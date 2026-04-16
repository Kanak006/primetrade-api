const swaggerJsdoc = require('swagger-jsdoc');

const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'PrimeTrade API',
      version: '1.0.0',
      description:
          'Scalable REST API with JWT Authentication & Role-Based Access Control',
      contact: {
        name: 'PrimeTrade.ai',
      },
    },
    servers: [
      {
        url: 'http://localhost:5000',
        description: 'Development server',
      },
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
        },
      },
      schemas: {
        User: {
          type: 'object',
          properties: {
            _id: {type: 'string'},
            name: {type: 'string'},
            email: {type: 'string'},
            role: {type: 'string', enum: ['user', 'admin']},
            createdAt: {type: 'string', format: 'date-time'},
          },
        },
        Task: {
          type: 'object',
          properties: {
            _id: {type: 'string'},
            title: {type: 'string'},
            description: {type: 'string'},
            status: {type: 'string', enum: ['todo', 'in-progress', 'done']},
            priority: {type: 'string', enum: ['low', 'medium', 'high']},
            owner: {type: 'string'},
            createdAt: {type: 'string', format: 'date-time'},
          },
        },
        Error: {
          type: 'object',
          properties: {
            success: {type: 'boolean', example: false},
            message: {type: 'string'},
            errors: {type: 'array', items: {type: 'object'}},
          },
        },
      },
    },
    security: [{bearerAuth: []}],
  },
  apis: ['./src/modules/**/*.routes.js'],
};

module.exports = swaggerJsdoc(options);