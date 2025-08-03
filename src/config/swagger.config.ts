import { INestApplication } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import * as fs from 'fs';
import * as YAML from 'yaml';

const setupSwagger = (app: INestApplication) => {
  const config = new DocumentBuilder()
    .setTitle('TheAvoTree API')
    .setDescription('The API for The Avo Tree')
    .setVersion('1.0')
    .addBearerAuth(
      {
        type: 'http',
        scheme: 'Bearer',
        bearerFormat: 'JWT',
        name: 'JWT',
        description: 'Enter JWT token',
        in: 'header',
      },
      'JWT-auth',
    )
    .build();

  const documentFactory = () =>
    SwaggerModule.createDocument(app, config, {
      deepScanRoutes: true,
    });

  const document = SwaggerModule.createDocument(app, config);

  // ✅ Convert and save as YAML
  const yaml = YAML.stringify(document);
  fs.writeFileSync('public/swagger/swagger.yml', yaml);

  SwaggerModule.setup('docs', app, documentFactory, {
    yamlDocumentUrl: '/docs/yml',
    swaggerOptions: {
      persistAuthorization: true,
      security: [{ 'JWT-auth': [] }],
      docExpansion: 'none',
      filter: true,
      showRequestDuration: true,
      defaultModelsExpandDepth: 3,
      defaultModelExpandDepth: 3,
    },
  });
};

export default setupSwagger;
