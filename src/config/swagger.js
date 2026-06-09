const swaggerJsdoc = require('swagger-jsdoc');

const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'GSSoC University Analytics API',
      version: '1.0.0',
      description:
        'Production-ready backend API that tracks GSSoC 2026 participants from Rai University and Swaminarayan University. Data sourced from the official GSSoC leaderboard API.',
      contact: {
        name: 'API Support',
      },
      license: {
        name: 'MIT',
      },
    },
    servers: [
      {
        url: 'http://localhost:5000',
        description: 'Development server',
      },
    ],
    tags: [
      { name: 'Health', description: 'Server health check' },
      { name: 'Universities', description: 'University-level endpoints' },
      { name: 'Analytics', description: 'Comparison and statistics' },
      { name: 'Participants', description: 'Participant search and rankings' },
      { name: 'Scraper', description: 'Manual data refresh' },
    ],
    paths: {
      '/api/health': {
        get: {
          tags: ['Health'],
          summary: 'Health check',
          description: 'Returns server health status, uptime, and database connectivity.',
          responses: {
            200: {
              description: 'Server is healthy',
              content: {
                'application/json': {
                  schema: {
                    type: 'object',
                    properties: {
                      success: { type: 'boolean', example: true },
                      status: { type: 'string', example: 'ok' },
                      timestamp: { type: 'string', example: '2026-06-08T19:00:00.000Z' },
                      uptime: { type: 'number', example: 3600 },
                      database: { type: 'string', example: 'connected' },
                      environment: { type: 'string', example: 'development' },
                    },
                  },
                },
              },
            },
          },
        },
      },
      '/api/universities': {
        get: {
          tags: ['Universities'],
          summary: 'List tracked universities',
          responses: {
            200: {
              description: 'List of tracked universities',
              content: {
                'application/json': {
                  schema: {
                    type: 'object',
                    properties: {
                      success: { type: 'boolean' },
                      data: {
                        type: 'array',
                        items: { type: 'string' },
                        example: ['Rai University', 'Swaminarayan University'],
                      },
                    },
                  },
                },
              },
            },
          },
        },
      },
      '/api/university/rai': {
        get: {
          tags: ['Universities'],
          summary: 'Get Rai University participants',
          description: 'Returns all participants, total count, total score, and average score.',
          responses: {
            200: {
              description: 'Rai University data',
              content: { 'application/json': { schema: { $ref: '#/components/schemas/UniversitySummary' } } },
            },
          },
        },
      },
      '/api/university/swaminarayan': {
        get: {
          tags: ['Universities'],
          summary: 'Get Swaminarayan University participants',
          description: 'Returns all participants, total count, total score, and average score.',
          responses: {
            200: {
              description: 'Swaminarayan University data',
              content: { 'application/json': { schema: { $ref: '#/components/schemas/UniversitySummary' } } },
            },
          },
        },
      },
      '/api/compare': {
        get: {
          tags: ['Analytics'],
          summary: 'Compare both universities',
          description: 'Side-by-side comparison with winner determination based on total score.',
          responses: {
            200: {
              description: 'Comparison result',
              content: {
                'application/json': {
                  schema: {
                    type: 'object',
                    properties: {
                      success: { type: 'boolean' },
                      data: {
                        type: 'object',
                        properties: {
                          rai: { $ref: '#/components/schemas/UniversityBrief' },
                          swaminarayan: { $ref: '#/components/schemas/UniversityBrief' },
                          winner: { type: 'object' },
                        },
                      },
                    },
                  },
                },
              },
            },
          },
        },
      },
      '/api/top-contributors': {
        get: {
          tags: ['Participants'],
          summary: 'Get top contributors',
          parameters: [
            {
              name: 'university',
              in: 'query',
              required: false,
              schema: { type: 'string', enum: ['rai', 'swaminarayan'] },
              description: 'Filter by university',
            },
            {
              name: 'limit',
              in: 'query',
              required: false,
              schema: { type: 'integer', default: 10, minimum: 1, maximum: 100 },
              description: 'Number of results',
            },
          ],
          responses: {
            200: { description: 'Top contributors list' },
          },
        },
      },
      '/api/search': {
        get: {
          tags: ['Participants'],
          summary: 'Search participants by name',
          parameters: [
            {
              name: 'name',
              in: 'query',
              required: true,
              schema: { type: 'string', minLength: 2 },
              description: 'Name search query (case-insensitive)',
              example: 'Rachit',
            },
          ],
          responses: {
            200: { description: 'Search results' },
            400: { description: 'Missing or invalid name parameter' },
          },
        },
      },
      '/api/stats': {
        get: {
          tags: ['Analytics'],
          summary: 'Get aggregate statistics',
          responses: {
            200: {
              description: 'Overall statistics',
              content: {
                'application/json': {
                  schema: {
                    type: 'object',
                    properties: {
                      success: { type: 'boolean' },
                      data: {
                        type: 'object',
                        properties: {
                          totalParticipants: { type: 'integer' },
                          raiParticipants: { type: 'integer' },
                          swaminarayanParticipants: { type: 'integer' },
                          totalScore: { type: 'integer' },
                          raiTotalScore: { type: 'integer' },
                          swaminarayanTotalScore: { type: 'integer' },
                          lastUpdated: { type: 'string', nullable: true },
                        },
                      },
                    },
                  },
                },
              },
            },
          },
        },
      },
      '/api/sync': {
        post: {
          tags: ['Sync'],
          summary: 'Manually trigger a data sync',
          description: 'Fetches latest data from the GSSoC leaderboard API and updates the database.',
          responses: {
            200: { description: 'Sync completed successfully' },
          },
        },
      },
    },
    components: {
      schemas: {
        Participant: {
          type: 'object',
          properties: {
            name: { type: 'string', example: 'Krish Khinchi' },
            college: { type: 'string', example: 'Rai University' },
            university: { type: 'string', example: 'Rai University' },
            city: { type: 'string', example: 'Ahmedabad, India' },
            role: { type: 'string', example: 'Student' },
            roles: { type: 'array', items: { type: 'string' }, example: ['contributor'] },
            track: { type: 'string', example: 'Open Source Track' },
            tracks: { type: 'array', items: { type: 'string' } },
            rank: { type: 'integer', example: 1 },
            score: { type: 'integer', example: 5437 },
            githubUrl: { type: 'string' },
            githubUser: { type: 'string' },
            linkedinUrl: { type: 'string' },
            updatedAt: { type: 'string' },
          },
        },
        UniversitySummary: {
          type: 'object',
          properties: {
            success: { type: 'boolean' },
            data: {
              type: 'object',
              properties: {
                university: { type: 'string' },
                participants: { type: 'array', items: { $ref: '#/components/schemas/Participant' } },
                totalParticipants: { type: 'integer' },
                totalScore: { type: 'integer' },
                averageScore: { type: 'number' },
              },
            },
          },
        },
        UniversityBrief: {
          type: 'object',
          properties: {
            university: { type: 'string' },
            totalParticipants: { type: 'integer' },
            totalScore: { type: 'integer' },
            averageScore: { type: 'number' },
            topContributor: { $ref: '#/components/schemas/Participant' },
          },
        },
      },
    },
  },
  apis: [], // We define docs inline above, not via JSDoc comments
};

module.exports = swaggerJsdoc(options);
