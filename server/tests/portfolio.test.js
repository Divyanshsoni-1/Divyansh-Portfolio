import { after, before, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';

let mongod;
let baseUrl;
let httpServer;
let Admin;
let Photo;
let hashPassword;
let env;
let seedInitialPortfolioData;

function extractCookiePair(setCookieHeaders) {
  const cookieLine = (setCookieHeaders || []).find((header) =>
    header.startsWith(`${env.sessionCookieName}=`)
  );
  if (!cookieLine) return '';
  return cookieLine.split(';')[0];
}

describe('Phase 5 Complete Portfolio CMS API & Media Security', () => {
  let adminCookie = '';

  before(async () => {
    mongod = await MongoMemoryServer.create();
    const uri = mongod.getUri();

    process.env.NODE_ENV = 'development';
    process.env.MONGODB_URI = uri;
    process.env.CORS_ORIGIN = 'http://localhost:5173';
    process.env.RATE_LIMIT_MAX = '500';

    ({ env } = await import('../src/config/env.js'));
    const { connectDatabase } = await import('../src/config/database.js');
    ({ Admin } = await import('../src/models/Admin.js'));
    ({ Photo } = await import('../src/models/Photo.js'));
    ({ hashPassword } = await import('../src/services/passwordService.js'));
    ({ seedInitialPortfolioData } = await import('../src/services/seedService.js'));
    const { createApp } = await import('../src/app.js');

    const dbResult = await connectDatabase();
    assert.equal(dbResult.connected, true);
    await Admin.syncIndexes();
    await Photo.syncIndexes();

    await Admin.create({
      email: 'cms.full@example.com',
      passwordHash: await hashPassword('FullPortfolio#Pass2026'),
      role: 'admin',
    });

    const app = createApp();
    httpServer = http.createServer(app);
    await new Promise((resolve) => httpServer.listen(0, '127.0.0.1', resolve));
    baseUrl = `http://127.0.0.1:${httpServer.address().port}`;

    const loginRes = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'cms.full@example.com',
        password: 'FullPortfolio#Pass2026',
      }),
    });
    assert.equal(loginRes.status, 200);
    adminCookie = extractCookiePair(loginRes.headers.getSetCookie());
    assert.ok(adminCookie);
  });

  after(async () => {
    if (httpServer) {
      await new Promise((resolve, reject) => {
        httpServer.close((err) => (err ? reject(err) : resolve()));
      });
    }
    if (mongoose.connection.readyState !== 0) {
      await mongoose.disconnect();
    }
    if (mongod) {
      await mongod.stop();
    }
  });

  it('seeds all 42 photography entries and verified portfolio modules idempotently', async () => {
    const first = await seedInitialPortfolioData();
    assert.equal(first.alreadySeeded, false);
    assert.equal(first.photos, 42);
    assert.equal(first.socialProjects, 3);
    assert.equal(first.videoProjects, 4);
    assert.equal(first.techProjects, 2);
    assert.equal(first.experiences, 5);
    assert.equal(first.skillCategories, 4);
    assert.ok(first.skills >= 30);
    assert.equal(first.settings, 1);

    const img5480 = await Photo.findOne({ filename: 'IMG_5480.jpg' });
    assert.deepEqual(img5480.artists, []);
    assert.equal(img5480.subjectCaption, '');

    const second = await seedInitialPortfolioData();
    assert.equal(second.alreadySeeded, true);
  });

  it('blocks unauthenticated access to all admin CMS & dashboard endpoints', async () => {
    const adminPaths = [
      ['GET', '/api/admin/dashboard'],
      ['GET', '/api/admin/media/status'],
      ['GET', '/api/admin/photos'],
      ['POST', '/api/admin/photos'],
      ['GET', '/api/admin/social-projects'],
      ['GET', '/api/admin/videos'],
      ['GET', '/api/admin/tech-projects'],
      ['GET', '/api/admin/experience'],
      ['GET', '/api/admin/skills'],
      ['GET', '/api/admin/settings'],
      ['PUT', '/api/admin/settings'],
    ];

    for (const [method, urlPath] of adminPaths) {
      const res = await fetch(`${baseUrl}${urlPath}`, { method });
      assert.equal(res.status, 401, `${method} ${urlPath} must require auth`);
    }
  });

  it('returns live dashboard stats and honest media storage capabilities', async () => {
    const res = await fetch(`${baseUrl}/api/admin/dashboard`, {
      headers: { Cookie: adminCookie },
    });
    const body = await res.json();

    assert.equal(res.status, 200);
    assert.equal(body.stats.publishedPhotos, 42);
    assert.equal(body.stats.publishedProjects, 9); // 3 social + 2 tech + 4 video
    assert.equal(body.stats.experienceEntries, 5);
    assert.equal(body.mediaCapabilities.persistentUploadsEnabled, false);
    assert.equal(body.mediaCapabilities.activeProvider, 'local-static');
  });

  it('supports Photography CRUD, search, category/visibility filters, pagination, reorder & unsafe URL rejection', async () => {
    const unsafeRes = await fetch(`${baseUrl}/api/admin/photos`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Cookie: adminCookie },
      body: JSON.stringify({
        title: 'Bad XSS URL',
        src: 'javascript:alert(1)',
        category: 'commercial',
        subcategory: 'product',
        archiveCategory: 'commercial',
      }),
    });
    assert.equal(unsafeRes.status, 400);

    const createRes = await fetch(`${baseUrl}/api/admin/photos`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Cookie: adminCookie },
      body: JSON.stringify({
        title: 'Architectural Studio Frame',
        series: 'Commercial Lookbook',
        src: 'https://images.example.com/studio-chair.jpg',
        category: 'commercial',
        subcategory: 'product',
        archiveCategory: 'commercial',
        published: false,
        featured: true,
      }),
    });
    const created = await createRes.json();
    assert.equal(createRes.status, 201);
    assert.equal(created.photo.storageProvider, 'external-url');
    assert.equal(created.photo.published, false);

    // Unpublished item MUST stay hidden on public endpoint
    const publicRes = await fetch(`${baseUrl}/api/portfolio/photography?archiveCategory=commercial`);
    const publicBody = await publicRes.json();
    assert.equal(publicRes.status, 200);
    assert.equal(publicBody.photos.length, 0);

    // Publish via PATCH and verify pagination + search
    const patchRes = await fetch(`${baseUrl}/api/admin/photos/${created.photo.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', Cookie: adminCookie },
      body: JSON.stringify({ published: true, title: 'Architectural Studio Frame v2' }),
    });
    assert.equal(patchRes.status, 200);

    const publicAfterPublish = await fetch(`${baseUrl}/api/portfolio/photography?archiveCategory=commercial`);
    const publicAfterBody = await publicAfterPublish.json();
    assert.equal(publicAfterBody.photos.length, 1);
    assert.equal(publicAfterBody.photos[0].title, 'Architectural Studio Frame v2');

    const paginatedAdmin = await fetch(
      `${baseUrl}/api/admin/photos?archiveCategory=commercial&search=Architectural&page=1&limit=5`,
      { headers: { Cookie: adminCookie } }
    );
    const paginatedBody = await paginatedAdmin.json();
    assert.equal(paginatedAdmin.status, 200);
    assert.equal(paginatedBody.photos.length, 1);
    assert.equal(paginatedBody.pagination.total, 1);
    assert.equal(paginatedBody.summary.byArchiveCategory.portraits, 8);

    const portraitAdmin = await fetch(
      `${baseUrl}/api/admin/photos?archiveCategory=portraits`,
      { headers: { Cookie: adminCookie } }
    ).then((r) => r.json());
    assert.equal(portraitAdmin.photos.length, 8);

    // Reorder first 2 photos
    const page1 = await fetch(`${baseUrl}/api/admin/photos?limit=2`, {
      headers: { Cookie: adminCookie },
    }).then((r) => r.json());
    const reversedIds = [page1.photos[1].id, page1.photos[0].id];
    const reorderRes = await fetch(`${baseUrl}/api/admin/photos/reorder`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', Cookie: adminCookie },
      body: JSON.stringify({ orderedIds: reversedIds }),
    });
    assert.equal(reorderRes.status, 200);

    // Invalid ID rejected
    const badIdRes = await fetch(`${baseUrl}/api/admin/photos/invalid-id`, {
      method: 'DELETE',
      headers: { Cookie: adminCookie },
    });
    assert.equal(badIdRes.status, 400);

    // Clean delete
    const deleteRes = await fetch(`${baseUrl}/api/admin/photos/${created.photo.id}`, {
      method: 'DELETE',
      headers: { Cookie: adminCookie },
    });
    assert.equal(deleteRes.status, 200);
  });

  it('supports Social Media, Videography, Tech Projects, Experience, Skills, and Settings CRUD & visibility', async () => {
    // 1. Social Project
    const socialCreate = await fetch(`${baseUrl}/api/admin/social-projects`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Cookie: adminCookie },
      body: JSON.stringify({
        title: 'Studio Draft Case',
        role: 'Social Strategy',
        description: 'Hidden draft social case study',
        services: ['Planning'],
        published: false,
      }),
    }).then((r) => r.json());
    assert.ok(socialCreate.project.id);

    const publicSocial = await fetch(`${baseUrl}/api/portfolio/social-media`).then((r) => r.json());
    assert.equal(publicSocial.projects.length, 3); // Draft excluded

    await fetch(`${baseUrl}/api/admin/social-projects/${socialCreate.project.id}`, {
      method: 'DELETE',
      headers: { Cookie: adminCookie },
    });

    // 2. Video Project
    const videoCreate = await fetch(`${baseUrl}/api/admin/videos`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Cookie: adminCookie },
      body: JSON.stringify({
        category: 'Recap Film',
        title: 'Stage Recap Clip',
        description: 'Live recap video metadata',
        videoSrc: '/portfolio-assets/videos/concertAp.mp4',
        aspectRatio: '16 / 9',
        published: true,
      }),
    }).then((r) => r.json());
    assert.equal(videoCreate.video.storageProvider, 'local');
    await fetch(`${baseUrl}/api/admin/videos/${videoCreate.video.id}`, {
      method: 'DELETE',
      headers: { Cookie: adminCookie },
    });

    // 3. Tech Project
    const techCreate = await fetch(`${baseUrl}/api/admin/tech-projects`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Cookie: adminCookie },
      body: JSON.stringify({
        title: 'Portfolio API Gateway',
        description: 'Express REST API',
        technologies: ['Node.js', 'Express'],
        status: 'Live',
        featured: true,
        published: true,
      }),
    }).then((r) => r.json());
    assert.equal(techCreate.project.featured, true);
    await fetch(`${baseUrl}/api/admin/tech-projects/${techCreate.project.id}`, {
      method: 'DELETE',
      headers: { Cookie: adminCookie },
    });

    // 4. Experience
    const expCreate = await fetch(`${baseUrl}/api/admin/experience`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Cookie: adminCookie },
      body: JSON.stringify({
        organization: 'Jaipur Film Collective',
        role: 'Event Photographer',
        description: 'Documented live showcases',
        currentlyWorking: true,
        startDate: '2025',
      }),
    }).then((r) => r.json());
    assert.equal(expCreate.experience.currentlyWorking, true);
    await fetch(`${baseUrl}/api/admin/experience/${expCreate.experience.id}`, {
      method: 'DELETE',
      headers: { Cookie: adminCookie },
    });

    // 5. Skill Category + Skill
    const catCreate = await fetch(`${baseUrl}/api/admin/skill-categories`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Cookie: adminCookie },
      body: JSON.stringify({
        title: 'Backend Engineering',
        kicker: 'API // DB',
        published: true,
      }),
    }).then((r) => r.json());
    const skillCreate = await fetch(`${baseUrl}/api/admin/skills`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Cookie: adminCookie },
      body: JSON.stringify({
        name: 'MongoDB Atlas',
        categoryId: catCreate.category.id,
        proficiency: 'Proficient',
        isCoreTool: true,
        toolScope: 'DATABASE',
      }),
    }).then((r) => r.json());
    assert.equal(skillCreate.skill.name, 'MongoDB Atlas');

    await fetch(`${baseUrl}/api/admin/skill-categories/${catCreate.category.id}`, {
      method: 'DELETE',
      headers: { Cookie: adminCookie },
    });

    // 6. Website Settings update (including linkedinUrl + validation)
    const currentSettings = await fetch(`${baseUrl}/api/admin/settings`, {
      headers: { Cookie: adminCookie },
    }).then((r) => r.json());
    const updateSettingsRes = await fetch(`${baseUrl}/api/admin/settings`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', Cookie: adminCookie },
      body: JSON.stringify({
        ...currentSettings.settings,
        linkedinUrl: 'https://www.linkedin.com/in/divyansh-soni-test/',
        seoTitle: 'Divyansh Soni — Updated Studio Portfolio',
      }),
    });
    const updatedSettings = await updateSettingsRes.json();
    assert.equal(updateSettingsRes.status, 200);
    assert.equal(updatedSettings.settings.seoTitle, 'Divyansh Soni — Updated Studio Portfolio');
    assert.equal(
      updatedSettings.settings.linkedinUrl,
      'https://www.linkedin.com/in/divyansh-soni-test/'
    );

    const reloadedAdminSettings = await fetch(`${baseUrl}/api/admin/settings`, {
      headers: { Cookie: adminCookie },
    }).then((r) => r.json());
    assert.equal(
      reloadedAdminSettings.settings.linkedinUrl,
      'https://www.linkedin.com/in/divyansh-soni-test/'
    );

    const publicSettings = await fetch(`${baseUrl}/api/portfolio/settings`).then((r) => r.json());
    assert.equal(
      publicSettings.settings.linkedinUrl,
      'https://www.linkedin.com/in/divyansh-soni-test/'
    );

    const invalidLinkedinRes = await fetch(`${baseUrl}/api/admin/settings`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', Cookie: adminCookie },
      body: JSON.stringify({
        ...updatedSettings.settings,
        linkedinUrl: 'javascript:alert(1)',
      }),
    });
    assert.equal(invalidLinkedinRes.status, 400);
  });
});
