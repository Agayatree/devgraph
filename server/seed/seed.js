import { initDriver, getSession, closeDriver } from '../src/config/database.js';
import dotenv from 'dotenv';

dotenv.config();

const clearDatabase = async (session) => {
  console.log('🧹 Clearing existing database data...');
  await session.run('MATCH (n) DETACH DELETE n');
  console.log('✅ Database cleared.');
};

const createNodes = async (session) => {
  console.log('🌱 Creating nodes...');

  // 1. Create Skills
  const skills = [
    'React', 'JavaScript', 'HTML', 'CSS', 'Tailwind CSS',
    'Node.js', 'Express.js', 'MongoDB', 'TypeScript', 'Git',
    'REST APIs', 'Next.js'
  ];
  for (const skill of skills) {
    await session.run(
      'CREATE (s:Skill {name: $name})',
      { name: skill }
    );
  }
  console.log(`✅ Created ${skills.length} Skill nodes.`);

  // 2. Create Technologies
  const technologies = [
    'React', 'JavaScript', 'Node.js', 'Express.js', 'TypeScript', 'Tailwind CSS', 'Next.js'
  ];
  for (const tech of technologies) {
    await session.run(
      'CREATE (t:Technology {name: $name})',
      { name: tech }
    );
  }
  console.log(`✅ Created ${technologies.length} Technology nodes.`);

  // 3. Create Companies
  const companies = [
    { id: 'comp-technova', name: 'TechNova', location: 'Bangalore' },
    { id: 'comp-webworks', name: 'WebWorks', location: 'Remote' },
    { id: 'comp-codelabs', name: 'CodeLabs', location: 'Mumbai' },
    { id: 'comp-innovatex', name: 'InnovateX', location: 'Hyderabad' },
    { id: 'comp-cloudbridge', name: 'CloudBridge', location: 'Pune' }
  ];
  for (const comp of companies) {
    await session.run(
      'CREATE (c:Company {id: $id, name: $name, location: $location})',
      comp
    );
  }
  console.log(`✅ Created ${companies.length} Company nodes.`);

  // 4. Create Developers
  const developers = [
    { id: 'dev-priya', name: 'Priya Sharma', role: 'Frontend Developer', location: 'Bangalore' },
    { id: 'dev-rahul', name: 'Rahul Verma', role: 'Full Stack Developer', location: 'Delhi' },
    { id: 'dev-ananya', name: 'Ananya Das', role: 'UI Engineer', location: 'Kolkata' },
    { id: 'dev-arjun', name: 'Arjun Mehta', role: 'Software Engineer', location: 'Mumbai' },
    { id: 'dev-sneha', name: 'Sneha Patel', role: 'React Developer', location: 'Ahmedabad' },
    { id: 'dev-rohan', name: 'Rohan Singh', role: 'JavaScript Developer', location: 'Pune' }
  ];
  for (const dev of developers) {
    await session.run(
      'CREATE (d:Developer {id: $id, name: $name, role: $role, location: $location})',
      dev
    );
  }
  console.log(`✅ Created ${developers.length} Developer nodes.`);

  // 5. Create Projects
  const projects = [
    { id: 'proj-ecommerce', name: 'E-Commerce Dashboard', description: 'A high-performance modern commerce portal dashboard' },
    { id: 'proj-student', name: 'Student Management System', description: 'A system for tracking student enrollment and grading analytics' },
    { id: 'proj-task', name: 'Task Management App', description: 'Collaborative kanban boards and workflow automation tool' },
    { id: 'proj-inventory', name: 'Inventory Dashboard', description: 'Real-time stock alerts and asset tracking application' },
    { id: 'proj-learning', name: 'Learning Platform', description: 'Video streaming and interactive quiz courseware hub' }
  ];
  for (const proj of projects) {
    await session.run(
      'CREATE (p:Project {id: $id, name: $name, description: $description})',
      proj
    );
  }
  console.log(`✅ Created ${projects.length} Project nodes.`);

  // 6. Create Jobs
  const jobs = [
    { id: 'job-frontend', title: 'Frontend Developer', type: 'Full-time', location: 'Bangalore' },
    { id: 'job-react', title: 'React Developer', type: 'Contract', location: 'Remote' },
    { id: 'job-fullstack', title: 'Full Stack Developer', type: 'Full-time', location: 'Mumbai' },
    { id: 'job-js', title: 'JavaScript Developer', type: 'Part-time', location: 'Remote' },
    { id: 'job-ui', title: 'UI Engineer', type: 'Full-time', location: 'Hyderabad' },
    { id: 'job-swe', title: 'Software Engineer', type: 'Full-time', location: 'Bangalore' }
  ];
  for (const job of jobs) {
    await session.run(
      'CREATE (j:Job {id: $id, title: $title, type: $type, location: $location})',
      job
    );
  }
  console.log(`✅ Created ${jobs.length} Job nodes.`);
};

const createRelationships = async (session) => {
  console.log('🔗 Connecting relationships in the graph...');

  // 1. Developer -> Skill (HAS_SKILL)
  const devSkills = [
    { dev: 'dev-priya', skills: ['React', 'JavaScript', 'HTML', 'CSS', 'Tailwind CSS', 'Git'] },
    { dev: 'dev-rahul', skills: ['React', 'JavaScript', 'Node.js', 'Express.js', 'MongoDB', 'REST APIs', 'Git'] },
    { dev: 'dev-ananya', skills: ['React', 'JavaScript', 'HTML', 'CSS', 'Tailwind CSS'] },
    { dev: 'dev-arjun', skills: ['JavaScript', 'Node.js', 'TypeScript', 'REST APIs', 'Git'] },
    { dev: 'dev-sneha', skills: ['React', 'JavaScript', 'Tailwind CSS', 'Next.js', 'Git'] },
    { dev: 'dev-rohan', skills: ['JavaScript', 'HTML', 'CSS', 'Git', 'TypeScript'] }
  ];
  for (const ds of devSkills) {
    for (const skill of ds.skills) {
      await session.run(
        `MATCH (d:Developer {id: $devId})
         MATCH (s:Skill {name: $skillName})
         CREATE (d)-[:HAS_SKILL]->(s)`,
        { devId: ds.dev, skillName: skill }
      );
    }
  }
  console.log('   - Linked Developers to Skills (HAS_SKILL)');

  // 2. Developer -> Project (WORKED_ON)
  const devProjects = [
    { dev: 'dev-priya', projects: ['proj-ecommerce', 'proj-task'] },
    { dev: 'dev-rahul', projects: ['proj-learning', 'proj-student'] },
    { dev: 'dev-ananya', projects: ['proj-ecommerce', 'proj-inventory'] },
    { dev: 'dev-arjun', projects: ['proj-student'] },
    { dev: 'dev-sneha', projects: ['proj-task', 'proj-learning'] },
    { dev: 'dev-rohan', projects: ['proj-inventory'] }
  ];
  for (const dp of devProjects) {
    for (const projId of dp.projects) {
      await session.run(
        `MATCH (d:Developer {id: $devId})
         MATCH (p:Project {id: $projId})
         CREATE (d)-[:WORKED_ON]->(p)`,
        { devId: dp.dev, projId }
      );
    }
  }
  console.log('   - Linked Developers to Projects (WORKED_ON)');

  // 3. Project -> Technology (USES)
  const projTechs = [
    { proj: 'proj-ecommerce', techs: ['React', 'JavaScript', 'Tailwind CSS'] },
    { proj: 'proj-student', techs: ['React', 'Node.js', 'Express.js'] },
    { proj: 'proj-task', techs: ['React', 'Tailwind CSS', 'Next.js'] },
    { proj: 'proj-inventory', techs: ['JavaScript', 'Tailwind CSS'] },
    { proj: 'proj-learning', techs: ['React', 'Node.js', 'Express.js', 'TypeScript'] }
  ];
  for (const pt of projTechs) {
    for (const tech of pt.techs) {
      await session.run(
        `MATCH (p:Project {id: $projId})
         MATCH (t:Technology {name: $techName})
         CREATE (p)-[:USES]->(t)`,
        { projId: pt.proj, techName: tech }
      );
    }
  }
  console.log('   - Linked Projects to Technologies (USES)');

  // 4. Job -> Skill (REQUIRES)
  const jobSkills = [
    { job: 'job-frontend', skills: ['React', 'JavaScript', 'HTML', 'CSS', 'Tailwind CSS', 'Git'] },
    { job: 'job-react', skills: ['React', 'JavaScript', 'Tailwind CSS', 'Next.js', 'Git'] },
    { job: 'job-fullstack', skills: ['React', 'JavaScript', 'Node.js', 'Express.js', 'MongoDB', 'REST APIs'] },
    { job: 'job-js', skills: ['JavaScript', 'HTML', 'CSS', 'Git', 'TypeScript'] },
    { job: 'job-ui', skills: ['React', 'HTML', 'CSS', 'Tailwind CSS'] },
    { job: 'job-swe', skills: ['JavaScript', 'Node.js', 'TypeScript', 'REST APIs', 'Git'] }
  ];
  for (const js of jobSkills) {
    for (const skill of js.skills) {
      await session.run(
        `MATCH (j:Job {id: $jobId})
         MATCH (s:Skill {name: $skillName})
         CREATE (j)-[:REQUIRES]->(s)`,
        { jobId: js.job, skillName: skill }
      );
    }
  }
  console.log('   - Linked Jobs to Skills (REQUIRES)');

  // 5. Job -> Company (POSTED_BY)
  const jobCompanies = [
    { job: 'job-frontend', comp: 'comp-technova' },
    { job: 'job-react', comp: 'comp-webworks' },
    { job: 'job-fullstack', comp: 'comp-codelabs' },
    { job: 'job-js', comp: 'comp-innovatex' },
    { job: 'job-ui', comp: 'comp-cloudbridge' },
    { job: 'job-swe', comp: 'comp-technova' }
  ];
  for (const jc of jobCompanies) {
    await session.run(
      `MATCH (j:Job {id: $jobId})
       MATCH (c:Company {id: $compId})
       CREATE (j)-[:POSTED_BY]->(c)`,
      { jobId: jc.job, compId: jc.comp }
    );
  }
  console.log('   - Linked Jobs to Companies (POSTED_BY)');

  // 6. Developer -> Technology (INTERESTED_IN)
  const devTechs = [
    { dev: 'dev-priya', techs: ['React', 'Next.js'] },
    { dev: 'dev-rahul', techs: ['Node.js', 'TypeScript'] },
    { dev: 'dev-ananya', techs: ['Tailwind CSS', 'Next.js'] },
    { dev: 'dev-arjun', techs: ['TypeScript'] },
    { dev: 'dev-sneha', techs: ['Next.js'] },
    { dev: 'dev-rohan', techs: ['JavaScript'] }
  ];
  for (const dt of devTechs) {
    for (const tech of dt.techs) {
      await session.run(
        `MATCH (d:Developer {id: $devId})
         MATCH (t:Technology {name: $techName})
         CREATE (d)-[:INTERESTED_IN]->(t)`,
        { devId: dt.dev, techName: tech }
      );
    }
  }
  console.log('   - Linked Developers to Technologies (INTERESTED_IN)');
};

const runSeed = async () => {
  console.log(' Starting CognoDB seed script...');
  const driver = await initDriver();
  
  if (!driver) {
    console.error('❌ CognoDB database connection or verification failed. Seeding aborted.');
    process.exit(1);
  }

  const session = getSession();

  try {
    await clearDatabase(session);
    await createNodes(session);
    await createRelationships(session);
    
    // Verify the resulting counts from the database
    const result = await session.run(
      `MATCH (d:Developer) WITH count(d) AS devs
       MATCH (s:Skill) WITH devs, count(s) AS skills
       MATCH (t:Technology) WITH devs, skills, count(t) AS techs
       MATCH (c:Company) WITH devs, skills, techs, count(c) AS companies
       MATCH (p:Project) WITH devs, skills, techs, companies, count(p) AS projects
       MATCH (j:Job) RETURN devs, skills, techs, companies, projects, count(j) AS jobs`
    );
    
    const record = result.records[0];
    const devs = record.get('devs');
    const skills = record.get('skills');
    const techs = record.get('techs');
    const companies = record.get('companies');
    const projects = record.get('projects');
    const jobs = record.get('jobs');

    console.log('\nSeed completed successfully.\n');
    console.log(`Developers: ${devs}`);
    console.log(`Skills: ${skills}`);
    console.log(`Technologies: ${techs}`);
    console.log(`Companies: ${companies}`);
    console.log(`Projects: ${projects}`);
    console.log(`Jobs: ${jobs}`);
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Seeding failed with error:', error.message || error);
    process.exit(1);
  } finally {
    await session.close();
    await closeDriver();
    console.log('👋 Seeding session closed.');
  }
};

runSeed();
