const axios = require('axios');
const Participant = require('../models/Participant');
const UniversitySnapshot = require('../models/UniversitySnapshot');
const config = require('../config');
const cache = require('../utils/cache');

class GSSOCService {
  /**
   * Sync data for all tracked universities
   */
  static async syncParticipants() {
    console.log('🔄 Starting GSSoC participants sync...');
    const startTime = Date.now();
    const results = {};

    try {
      const raiData = await GSSOCService.fetchRaiUniversity();
      await GSSOCService.saveParticipants('rai', raiData);
      await GSSOCService.createSnapshot('rai');
      results.rai = { success: true, count: raiData.length };
    } catch (err) {
      console.error('❌ Failed to sync Rai University:', err.message);
      results.rai = { success: false, error: err.message };
    }

    try {
      const swamData = await GSSOCService.fetchSwaminarayanUniversity();
      await GSSOCService.saveParticipants('swaminarayan', swamData);
      await GSSOCService.createSnapshot('swaminarayan');
      results.swaminarayan = { success: true, count: swamData.length };
    } catch (err) {
      console.error('❌ Failed to sync Swaminarayan University:', err.message);
      results.swaminarayan = { success: false, error: err.message };
    }

    const elapsed = ((Date.now() - startTime) / 1000).toFixed(2);
    
    // Invalidate API Cache
    try {
      await cache.flushAll();
      console.log('🧹 API cache invalidated after sync');
    } catch (e) {
      console.error('Failed to flush cache:', e.message);
    }

    console.log(`✅ Sync completed in ${elapsed}s`);
    return results;
  }

  /**
   * Fetch and strict filter Rai University participants
   */
  static async fetchRaiUniversity() {
    return GSSOCService.fetchWithPagination('Rai University', (p) => {
      const college = (p.college || '').trim().toLowerCase();
      return college === 'rai university';
    });
  }

  /**
   * Fetch and strict filter Swaminarayan University participants
   */
  static async fetchSwaminarayanUniversity() {
    return GSSOCService.fetchWithPagination('Swaminarayan University', (p) => {
      const college = (p.college || '').trim().toLowerCase();
      return college.includes('swaminarayan university');
    });
  }

  /**
   * Core fetcher handling the pagination logic from the GSSoC API
   */
  static async fetchWithPagination(searchQuery, filterFn) {
    const allData = [];
    let page = 1;
    let totalPages = 1;

    while (page <= totalPages) {
      const url = `${config.gssocApiBase}?q=${encodeURIComponent(searchQuery)}&page=${page}`;
      console.log(`  📡 Fetching: ${url}`);

      const response = await axios.get(url, {
        timeout: 30000,
        headers: { 'User-Agent': 'GSSoC-Analytics/1.0', Accept: 'application/json' },
      });

      const data = response.data;
      if (!data || !Array.isArray(data.participants)) {
        break;
      }

      totalPages = data.pages || 1;
      allData.push(...data.participants);
      page += 1;
    }

    const filtered = allData.filter(filterFn);
    return filtered;
  }

  /**
   * Upsert participants into MongoDB
   */
  static async saveParticipants(universityKey, participants) {
    if (participants.length === 0) return;

    // Fetch existing participants to compare
    const existingParticipants = await Participant.find({ universityKey }).select('creatorId score rank').lean();
    const existingMap = new Map(existingParticipants.map(p => [p.creatorId, p]));

    const bulkOps = participants.map((p) => {
      const existing = existingMap.get(p.creator_id);
      const previousRank = existing ? existing.rank : (p.rank || 0);
      const previousScore = existing ? existing.score : (p.score || 0);

      return {
        updateOne: {
          filter: { creatorId: p.creator_id },
          update: {
            $set: {
              universityKey,
              fullName: p.full_name,
              githubUser: p.github_user || '',
              githubUrl: p.github_url || '',
              linkedinUrl: p.linkedin_url || '',
              city: p.city || '',
              college: p.college,
              role: p.your_role || '',
              tracks: p.tracks || [],
              techStack: p.tech_stack || [],
              score: p.score || 0,
              rank: p.rank || 0,
              displayScore: p.displayScore || p.score || 0,
              previousRank,
              previousScore,
            },
          },
          upsert: true,
        },
      };
    });

    await Participant.bulkWrite(bulkOps);
  }

  /**
   * Create aggregate snapshot for a university
   */
  static async createSnapshot(universityKey) {
    const participants = await Participant.find({ universityKey }).sort({ score: -1 }).lean();
    if (participants.length === 0) return;

    const totalScore = participants.reduce((sum, p) => sum + p.score, 0);
    const highestScore = participants[0].score;
    const lowestScore = participants[participants.length - 1].score;
    const averageScore = parseFloat((totalScore / participants.length).toFixed(2));
    const universityName = universityKey === 'rai' ? 'Rai University' : 'Swaminarayan University';

    await UniversitySnapshot.create({
      universityKey,
      university: universityName,
      participants: participants.length,
      totalScore,
      averageScore,
      highestScore,
      lowestScore,
      topContributor: participants[0],
    });

    console.log(`  📊 Snapshot saved for ${universityName}`);
  }

  /**
   * Compare universities
   */
  static async compareUniversities() {
    const [raiParts, swamParts] = await Promise.all([
      Participant.find({ universityKey: 'rai' }).sort({ score: -1 }).lean(),
      Participant.find({ universityKey: 'swaminarayan' }).sort({ score: -1 }).lean(),
    ]);

    const buildStats = (parts, name) => {
      const totalScore = parts.reduce((s, p) => s + p.score, 0);
      return {
        university: name,
        participants: parts.length,
        totalScore,
        averageScore: parts.length ? parseFloat((totalScore / parts.length).toFixed(2)) : 0,
        highestScore: parts.length ? parts[0].score : 0,
        topContributor: parts.length ? parts[0] : null,
      };
    };

    const rai = buildStats(raiParts, 'Rai University');
    const swaminarayan = buildStats(swamParts, 'Swaminarayan University');

    let winner = { university: 'Tie', totalScore: rai.totalScore, reason: 'Equal scores' };
    if (rai.totalScore > swaminarayan.totalScore) {
      winner = { university: rai.university, totalScore: rai.totalScore, reason: 'Higher total score' };
    } else if (swaminarayan.totalScore > rai.totalScore) {
      winner = { university: swaminarayan.university, totalScore: swaminarayan.totalScore, reason: 'Higher total score' };
    }

    return { rai, swaminarayan, winner };
  }
}

module.exports = GSSOCService;
