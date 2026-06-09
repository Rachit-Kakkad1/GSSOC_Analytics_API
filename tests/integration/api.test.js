const request = require('supertest');
const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');
const axios = require('axios');

jest.mock('axios');
const app = require('../../src/app');
const Participant = require('../../src/models/Participant');
const UniversitySnapshot = require('../../src/models/UniversitySnapshot');

let mongoServer;

beforeAll(async () => {
  mongoServer = await MongoMemoryServer.create();
  const uri = mongoServer.getUri();
  await mongoose.connect(uri);

  // Seed data
  await Participant.create([
    {
      creatorId: 'user1',
      universityKey: 'rai',
      fullName: 'Alice',
      college: 'Rai University',
      city: 'Ahmedabad',
      score: 1000,
      rank: 1,
      previousScore: 500,
      previousRank: 2,
      techStack: ['React', 'Node.js'],
      tracks: ['Open Source']
    },
    {
      creatorId: 'user2',
      universityKey: 'swaminarayan',
      fullName: 'Bob',
      college: 'Swaminarayan University',
      city: 'Surat',
      score: 2000,
      rank: 1,
      previousScore: 2000,
      previousRank: 1,
      techStack: ['Python', 'AI/ML'],
      tracks: ['AI/ML']
    }
  ]);

  await UniversitySnapshot.create([
    {
      universityKey: 'rai',
      university: 'Rai University',
      participants: 1,
      totalScore: 1000,
      averageScore: 1000,
      highestScore: 1000,
      lowestScore: 1000,
    },
    {
      universityKey: 'swaminarayan',
      university: 'Swaminarayan University',
      participants: 1,
      totalScore: 2000,
      averageScore: 2000,
      highestScore: 2000,
      lowestScore: 2000,
    }
  ]);
});

afterAll(async () => {
  await mongoose.disconnect();
  await mongoServer.stop();
});

describe('GSSoC Analytics API Endpoints', () => {
  it('GET /api/health should return ok', async () => {
    const res = await request(app).get('/api/health');
    expect(res.statusCode).toEqual(200);
    expect(res.body.success).toBe(true);
  });

  it('GET /api/universities should return university list', async () => {
    const res = await request(app).get('/api/universities');
    expect(res.statusCode).toEqual(200);
    expect(res.body.data.length).toBe(2);
  });

  it('GET /api/compare should compare stats', async () => {
    const res = await request(app).get('/api/compare');
    expect(res.statusCode).toEqual(200);
    expect(res.body.data.winner.university).toBe('Swaminarayan University');
  });

  it('GET /api/stats should return aggregated stats', async () => {
    const res = await request(app).get('/api/stats');
    expect(res.statusCode).toEqual(200);
    expect(res.body.data.totalParticipants).toBe(2);
    expect(res.body.data.totalScore).toBe(3000);
  });

  it('GET /api/movers should return gainers and losers', async () => {
    const res = await request(app).get('/api/movers');
    expect(res.statusCode).toEqual(200);
    expect(res.body.data.gainers.length).toBe(1); // Alice improved rank from 2 to 1
    expect(res.body.data.gainers[0].fullName).toBe('Alice');
  });

  it('GET /api/insights/rai should return insights', async () => {
    const res = await request(app).get('/api/insights/rai');
    expect(res.statusCode).toEqual(200);
    expect(res.body.data.totalParticipants).toBe(1);
    expect(res.body.data.topTechStack.length).toBe(2);
  });

  it('GET /api/trends should return velocity and growth', async () => {
    const res = await request(app).get('/api/trends');
    expect(res.statusCode).toEqual(200);
    expect(res.body.data.rai).toBeDefined();
  });

  it('GET /api/history/compare should return historical data', async () => {
    const res = await request(app).get('/api/history/compare');
    expect(res.statusCode).toEqual(200);
    expect(res.body.data.length).toBeGreaterThan(0);
  });
  
  it('GET /api/analytics/tech-stack should return tech stack data', async () => {
    const res = await request(app).get('/api/analytics/tech-stack');
    expect(res.statusCode).toEqual(200);
    expect(res.body.data.length).toBe(4);
  });

  it('GET /api/university/rai should return rai participants', async () => {
    const res = await request(app).get('/api/university/rai');
    expect(res.statusCode).toEqual(200);
    expect(res.body.data[0].universityKey).toBe('rai');
  });

  it('GET /api/university/swaminarayan should return swam participants', async () => {
    const res = await request(app).get('/api/university/swaminarayan');
    expect(res.statusCode).toEqual(200);
    expect(res.body.data[0].universityKey).toBe('swaminarayan');
  });

  it('GET /api/top-contributors should return sorted list', async () => {
    const res = await request(app).get('/api/top-contributors?limit=1');
    expect(res.statusCode).toEqual(200);
    expect(res.body.data.length).toBe(1);
  });

  it('GET /api/search should find by name', async () => {
    const res = await request(app).get('/api/search?name=Alice');
    expect(res.statusCode).toEqual(200);
    expect(res.body.data[0].fullName).toBe('Alice');
  });

  it('POST /api/sync should trigger sync successfully', async () => {
    // Mock axios response for the sync API
    axios.get.mockResolvedValue({
      data: {
        pages: 1,
        participants: [
          {
            creator_id: 'user1',
            full_name: 'Alice Updated',
            college: 'Rai University',
            score: 1500,
            rank: 1,
            tech_stack: ['React', 'Node.js']
          }
        ]
      }
    });

    const res = await request(app).post('/api/sync');
    expect(res.statusCode).toEqual(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.rai.success).toBe(true);
  });
});
