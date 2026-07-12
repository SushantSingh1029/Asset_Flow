const swaggerJsdoc = require('swagger-jsdoc');

const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'AssetFlow API',
      version: '1.0.0',
      description: 'Enterprise Asset & Resource Management ERP API Documentation',
    },
    servers: [
      {
        url: 'http://localhost:5000/api',
        description: 'Development server',
      },
      {
        url: 'https://assetflow-api.onrender.com/api',
        description: 'Production server',
      }
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
        },
      },
    },
    security: [
      {
        bearerAuth: [],
      },
    ],
  },
  // We're pointing to the routes directory to pull JSDoc comments. 
  // We can also load from the previously generated .md files if needed, but for swagger-ui we usually use JSDoc or a YAML file.
  apis: ['./routes/*.js', './models/*.js'], 
};

const specs = swaggerJsdoc(options);

module.exports = specs;
