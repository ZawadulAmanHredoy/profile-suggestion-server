import swaggerJsdoc from 'swagger-jsdoc';
import { env } from './env';

export const swaggerSpec = swaggerJsdoc({
  definition: {
    openapi: '3.0.3',
    info: {
      title: 'AI-Powered LinkedIn Profile Builder API',
      version: '1.0.0',
      description:
        'Collects professional information, generates AI-optimized LinkedIn-ready content, ' +
        'and guides users through manually updating their LinkedIn profile. This API never ' +
        'writes to LinkedIn on the user\'s behalf.',
    },
    servers: [{ url: `http://localhost:${env.PORT}`, description: 'Local' }],
    components: {
      securitySchemes: {
        bearerAuth: { type: 'http', scheme: 'bearer', bearerFormat: 'JWT' },
      },
      schemas: {
        ErrorResponse: {
          type: 'object',
          properties: {
            success: { type: 'boolean', example: false },
            error: {
              type: 'object',
              properties: {
                code: { type: 'string' },
                message: { type: 'string' },
              },
            },
          },
        },
      },
    },
  },
  apis: [
    'src/modules/**/*.routes.ts',
    'src/modules/**/*.routes.js',
    'dist/modules/**/*.routes.js',
  ],
});
