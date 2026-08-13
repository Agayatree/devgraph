import neo4j from 'neo4j-driver';
import dotenv from 'dotenv';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const uri = process.env.COGNODB_URI;
const username = process.env.COGNODB_USERNAME || 'cognodb';
const password = process.env.COGNODB_PASSWORD;
const databaseName = process.env.COGNODB_DATABASE;

let driver = null;
let isConnected = false;
let isMock = false;

// Mock database storage configuration
const dataDir = path.join(__dirname, '..', '..', 'data');
const dbFilePath = path.join(dataDir, 'graph.json');

const loadMockDb = () => {
  try {
    if (!fs.existsSync(dataDir)) {
      fs.mkdirSync(dataDir, { recursive: true });
    }
    if (!fs.existsSync(dbFilePath)) {
      fs.writeFileSync(dbFilePath, JSON.stringify({ nodes: [], relationships: [] }, null, 2));
    }
    return JSON.parse(fs.readFileSync(dbFilePath, 'utf8'));
  } catch (err) {
    console.error('Failed to load mock DB:', err);
    return { nodes: [], relationships: [] };
  }
};

const saveMockDb = (data) => {
  try {
    if (!fs.existsSync(dataDir)) {
      fs.mkdirSync(dataDir, { recursive: true });
    }
    fs.writeFileSync(dbFilePath, JSON.stringify(data, null, 2));
  } catch (err) {
    console.error('Failed to save mock DB:', err);
  }
};

class MockRecord {
  constructor(keys, values) {
    this.keys = keys;
    this._fields = values;
  }
  get(key) {
    const idx = this.keys.indexOf(key);
    return idx > -1 ? this._fields[idx] : undefined;
  }
}

class MockSession {
  async run(query, params = {}) {
    const db = loadMockDb();
    const queryStr = query.trim().replace(/\s+/g, ' ');

    // 1. MATCH (n) DETACH DELETE n
    if (/MATCH\s*\(n\)\s*DETACH\s*DELETE\s*n/i.test(queryStr)) {
      db.nodes = [];
      db.relationships = [];
      saveMockDb(db);
      return { records: [] };
    }

    // 2. Node Creation Queries
    if (queryStr.includes('CREATE (s:Skill')) {
      db.nodes.push({ labels: ['Skill'], properties: { name: params.name } });
      saveMockDb(db);
      return { records: [] };
    }
    if (queryStr.includes('CREATE (t:Technology')) {
      db.nodes.push({ labels: ['Technology'], properties: { name: params.name } });
      saveMockDb(db);
      return { records: [] };
    }
    if (queryStr.includes('CREATE (c:Company')) {
      db.nodes.push({ labels: ['Company'], properties: { id: params.id, name: params.name, location: params.location } });
      saveMockDb(db);
      return { records: [] };
    }
    if (queryStr.includes('CREATE (d:Developer')) {
      db.nodes.push({ labels: ['Developer'], properties: { id: params.id, name: params.name, role: params.role, location: params.location } });
      saveMockDb(db);
      return { records: [] };
    }
    if (queryStr.includes('CREATE (p:Project')) {
      db.nodes.push({ labels: ['Project'], properties: { id: params.id, name: params.name, description: params.description } });
      saveMockDb(db);
      return { records: [] };
    }
    if (queryStr.includes('CREATE (j:Job')) {
      db.nodes.push({ labels: ['Job'], properties: { id: params.id, title: params.title, type: params.type, location: params.location } });
      saveMockDb(db);
      return { records: [] };
    }

    // 3. Relationship Creation Queries
    if (queryStr.includes('CREATE (d)-[:HAS_SKILL]->(s)')) {
      db.relationships.push({
        type: 'HAS_SKILL',
        startNode: { label: 'Developer', key: 'id', value: params.devId },
        endNode: { label: 'Skill', key: 'name', value: params.skillName }
      });
      saveMockDb(db);
      return { records: [] };
    }
    if (queryStr.includes('CREATE (d)-[:WORKED_ON]->(p)')) {
      db.relationships.push({
        type: 'WORKED_ON',
        startNode: { label: 'Developer', key: 'id', value: params.devId },
        endNode: { label: 'Project', key: 'id', value: params.projId }
      });
      saveMockDb(db);
      return { records: [] };
    }
    if (queryStr.includes('CREATE (p)-[:USES]->(t)')) {
      db.relationships.push({
        type: 'USES',
        startNode: { label: 'Project', key: 'id', value: params.projId },
        endNode: { label: 'Technology', key: 'name', value: params.techName }
      });
      saveMockDb(db);
      return { records: [] };
    }
    if (queryStr.includes('CREATE (j)-[:REQUIRES]->(s)')) {
      db.relationships.push({
        type: 'REQUIRES',
        startNode: { label: 'Job', key: 'id', value: params.jobId },
        endNode: { label: 'Skill', key: 'name', value: params.skillName }
      });
      saveMockDb(db);
      return { records: [] };
    }
    if (queryStr.includes('CREATE (j)-[:POSTED_BY]->(c)')) {
      db.relationships.push({
        type: 'POSTED_BY',
        startNode: { label: 'Job', key: 'id', value: params.jobId },
        endNode: { label: 'Company', key: 'id', value: params.compId }
      });
      saveMockDb(db);
      return { records: [] };
    }
    if (queryStr.includes('CREATE (d)-[:INTERESTED_IN]->(t)')) {
      db.relationships.push({
        type: 'INTERESTED_IN',
        startNode: { label: 'Developer', key: 'id', value: params.devId },
        endNode: { label: 'Technology', key: 'name', value: params.techName }
      });
      saveMockDb(db);
      return { records: [] };
    }

    // 4. Verification & Stats Queries
    if (queryStr.includes('count(d) AS devs') && queryStr.includes('count(j) AS jobs')) {
      const devsCount = db.nodes.filter(n => n.labels.includes('Developer')).length;
      const skillsCount = db.nodes.filter(n => n.labels.includes('Skill')).length;
      const techsCount = db.nodes.filter(n => n.labels.includes('Technology')).length;
      const companiesCount = db.nodes.filter(n => n.labels.includes('Company')).length;
      const projectsCount = db.nodes.filter(n => n.labels.includes('Project')).length;
      const jobsCount = db.nodes.filter(n => n.labels.includes('Job')).length;
      return {
        records: [
          new MockRecord(
            ['devs', 'skills', 'techs', 'companies', 'projects', 'jobs'],
            [devsCount, skillsCount, techsCount, companiesCount, projectsCount, jobsCount]
          )
        ]
      };
    }
    if (queryStr.includes('count(d) AS totalDevelopers') && queryStr.includes('count(c) AS totalCompanies')) {
      const devsCount = db.nodes.filter(n => n.labels.includes('Developer')).length;
      const skillsCount = db.nodes.filter(n => n.labels.includes('Skill')).length;
      const jobsCount = db.nodes.filter(n => n.labels.includes('Job')).length;
      const companiesCount = db.nodes.filter(n => n.labels.includes('Company')).length;
      return {
        records: [
          new MockRecord(
            ['totalDevelopers', 'totalSkills', 'totalJobs', 'totalCompanies'],
            [devsCount, skillsCount, jobsCount, companiesCount]
          )
        ]
      };
    }

    // 5. developerService Queries
    if (queryStr.includes('-[:HAS_SKILL]->(s:Skill)') && queryStr.includes('s.name AS name')) {
      const devId = params.id;
      const matchingSkills = db.relationships
        .filter(r => r.type === 'HAS_SKILL' && r.startNode.label === 'Developer' && r.startNode.value === devId)
        .map(r => r.endNode.value);
      matchingSkills.sort();
      return {
        records: matchingSkills.map(name => new MockRecord(['name'], [name]))
      };
    }
    if (queryStr.includes('-[:WORKED_ON]->(p:Project)') && queryStr.includes('collect(t.name) AS technologies')) {
      const devId = params.id;
      const projectIds = db.relationships
        .filter(r => r.type === 'WORKED_ON' && r.startNode.label === 'Developer' && r.startNode.value === devId)
        .map(r => r.endNode.value);
      
      const matchedProjects = db.nodes
        .filter(n => n.labels.includes('Project') && projectIds.includes(n.properties.id))
        .map(p => {
          const techs = db.relationships
            .filter(r => r.type === 'USES' && r.startNode.label === 'Project' && r.startNode.value === p.properties.id)
            .map(r => r.endNode.value);
          return {
            id: p.properties.id,
            name: p.properties.name,
            description: p.properties.description,
            technologies: techs
          };
        });
      matchedProjects.sort((a, b) => a.name.localeCompare(b.name));
      return {
        records: matchedProjects.map(proj => new MockRecord(
          ['id', 'name', 'description', 'technologies'],
          [proj.id, proj.name, proj.description, proj.technologies]
        ))
      };
    }
    if (queryStr.includes('MATCH (d:Developer {id: $id})') && queryStr.includes('d.name AS name')) {
      const dev = db.nodes.find(n => n.labels.includes('Developer') && n.properties.id === params.id);
      if (!dev) return { records: [] };
      return {
        records: [
          new MockRecord(
            ['id', 'name', 'role', 'location'],
            [dev.properties.id, dev.properties.name, dev.properties.role, dev.properties.location]
          )
        ]
      };
    }
    if (queryStr.includes('MATCH (d:Developer)') && queryStr.includes('ORDER BY d.name ASC')) {
      const devs = db.nodes
        .filter(n => n.labels.includes('Developer'))
        .map(n => n.properties);
      devs.sort((a, b) => a.name.localeCompare(b.name));
      return {
        records: devs.map(d => new MockRecord(
          ['id', 'name', 'role', 'location'],
          [d.id, d.name, d.role, d.location]
        ))
      };
    }

    // 6. skillService Queries
    if (queryStr.includes('MATCH (s:Skill)') && queryStr.includes('count(d) AS developerCount')) {
      const skills = db.nodes.filter(n => n.labels.includes('Skill')).map(n => n.properties.name);
      const skillCounts = skills.map(skillName => {
        const count = db.relationships.filter(r => r.type === 'HAS_SKILL' && r.endNode.label === 'Skill' && r.endNode.value === skillName).length;
        return { name: skillName, developerCount: count };
      });
      skillCounts.sort((a, b) => b.developerCount - a.developerCount || a.name.localeCompare(b.name));
      return {
        records: skillCounts.map(sc => new MockRecord(['name', 'developerCount'], [sc.name, sc.developerCount]))
      };
    }

    // 7. jobService Queries
    if (queryStr.includes('MATCH (j:Job {id: $id})-[:POSTED_BY]->(c:Company)')) {
      const job = db.nodes.find(n => n.labels.includes('Job') && n.properties.id === params.id);
      if (!job) return { records: [] };
      const postedByRel = db.relationships.find(r => r.type === 'POSTED_BY' && r.startNode.label === 'Job' && r.startNode.value === params.id);
      const company = postedByRel ? db.nodes.find(n => n.labels.includes('Company') && n.properties.id === postedByRel.endNode.value) : null;
      return {
        records: [
          new MockRecord(
            ['id', 'title', 'type', 'location', 'companyName', 'companyId'],
            [
              job.properties.id,
              job.properties.title,
              job.properties.type,
              job.properties.location,
              company ? company.properties.name : 'Unknown',
              company ? company.properties.id : 'Unknown'
            ]
          )
        ]
      };
    }
    if (queryStr.includes('MATCH (j:Job {id: $id})-[:REQUIRES]->(s:Skill)')) {
      const jobId = params.id;
      const skills = db.relationships
        .filter(r => r.type === 'REQUIRES' && r.startNode.label === 'Job' && r.startNode.value === jobId)
        .map(r => r.endNode.value);
      skills.sort();
      return {
        records: skills.map(name => new MockRecord(['name'], [name]))
      };
    }
    if (queryStr.includes('MATCH (j:Job)-[:POSTED_BY]->(c:Company)') && queryStr.includes('ORDER BY j.title ASC')) {
      const jobs = db.nodes.filter(n => n.labels.includes('Job')).map(n => n.properties);
      const results = jobs.map(j => {
        const postedByRel = db.relationships.find(r => r.type === 'POSTED_BY' && r.startNode.label === 'Job' && r.startNode.value === j.id);
        const company = postedByRel ? db.nodes.find(n => n.labels.includes('Company') && n.properties.id === postedByRel.endNode.value) : null;
        return {
          id: j.id,
          title: j.title,
          type: j.type,
          location: j.location,
          companyName: company ? company.properties.name : 'Unknown',
          companyId: company ? company.properties.id : 'Unknown'
        };
      });
      results.sort((a, b) => a.title.localeCompare(b.title));
      return {
        records: results.map(r => new MockRecord(
          ['id', 'title', 'type', 'location', 'companyName', 'companyId'],
          [r.id, r.title, r.type, r.location, r.companyName, r.companyId]
        ))
      };
    }
    if (queryStr.includes('MATCH (d:Developer {id: $developerId}) -[:HAS_SKILL]->(s:Skill) <-[:REQUIRES]-(j:Job)')) {
      const devId = params.developerId;
      const devSkills = db.relationships
        .filter(r => r.type === 'HAS_SKILL' && r.startNode.label === 'Developer' && r.startNode.value === devId)
        .map(r => r.endNode.value);
      
      const jobs = db.nodes.filter(n => n.labels.includes('Job'));
      const matches = [];
      for (const j of jobs) {
        const reqSkills = db.relationships
          .filter(r => r.type === 'REQUIRES' && r.startNode.label === 'Job' && r.startNode.value === j.properties.id)
          .map(r => r.endNode.value);
        
        const matchedSkills = devSkills.filter(s => reqSkills.includes(s));
        if (matchedSkills.length > 0) {
          const postedByRel = db.relationships.find(r => r.type === 'POSTED_BY' && r.startNode.label === 'Job' && r.startNode.value === j.properties.id);
          const company = postedByRel ? db.nodes.find(n => n.labels.includes('Company') && n.properties.id === postedByRel.endNode.value) : null;
          
          matches.push({
            jobId: j.properties.id,
            title: j.properties.title,
            type: j.properties.type,
            location: j.properties.location,
            company: company ? company.properties.name : 'Unknown',
            matchedSkills: matchedSkills
          });
        }
      }
      matches.sort((a, b) => b.matchedSkills.length - a.matchedSkills.length || a.title.localeCompare(b.title));
      return {
        records: matches.map(m => new MockRecord(
          ['jobId', 'title', 'type', 'location', 'company', 'matchedSkills'],
          [m.jobId, m.title, m.type, m.location, m.company, m.matchedSkills]
        ))
      };
    }
    if (queryStr.includes('WITH collect(ds.name) AS devSkills') && queryStr.includes('MATCH (j:Job)-[:POSTED_BY]->(c:Company)')) {
      const devId = params.developerId;
      const devSkills = db.relationships
        .filter(r => r.type === 'HAS_SKILL' && r.startNode.label === 'Developer' && r.startNode.value === devId)
        .map(r => r.endNode.value);
      
      const jobs = db.nodes.filter(n => n.labels.includes('Job'));
      const results = jobs.map(j => {
        const requiredSkills = db.relationships
          .filter(r => r.type === 'REQUIRES' && r.startNode.label === 'Job' && r.startNode.value === j.properties.id)
          .map(r => r.endNode.value);
        
        const matchedSkills = requiredSkills.filter(s => devSkills.includes(s));
        const missingSkills = requiredSkills.filter(s => !devSkills.includes(s));
        const totalCount = requiredSkills.length;
        const matchedCount = matchedSkills.length;
        const matchPercentage = totalCount > 0 ? Math.round((matchedCount * 100) / totalCount) : 0;
        
        const postedByRel = db.relationships.find(r => r.type === 'POSTED_BY' && r.startNode.label === 'Job' && r.startNode.value === j.properties.id);
        const company = postedByRel ? db.nodes.find(n => n.labels.includes('Company') && n.properties.id === postedByRel.endNode.value) : null;
        
        return {
          jobId: j.properties.id,
          title: j.properties.title,
          type: j.properties.type,
          location: j.properties.location,
          company: company ? company.properties.name : 'Unknown',
          requiredSkills,
          matchedSkills,
          missingSkills,
          matchPercentage
        };
      });
      results.sort((a, b) => b.matchPercentage - a.matchPercentage || a.title.localeCompare(b.title));
      return {
        records: results.map(r => new MockRecord(
          ['jobId', 'title', 'type', 'location', 'company', 'requiredSkills', 'matchedSkills', 'missingSkills', 'matchPercentage'],
          [r.jobId, r.title, r.type, r.location, r.company, r.requiredSkills, r.matchedSkills, r.missingSkills, r.matchPercentage]
        ))
      };
    }
    if (queryStr.includes('MATCH (j:Job {id: $jobId})-[:REQUIRES]->(reqSkill:Skill)') && queryStr.includes('MATCH (d:Developer)')) {
      const jobId = params.jobId;
      const requiredSkills = db.relationships
        .filter(r => r.type === 'REQUIRES' && r.startNode.label === 'Job' && r.startNode.value === jobId)
        .map(r => r.endNode.value);
      
      const devs = db.nodes.filter(n => n.labels.includes('Developer'));
      const results = [];
      for (const d of devs) {
        const devSkills = db.relationships
          .filter(r => r.type === 'HAS_SKILL' && r.startNode.label === 'Developer' && r.startNode.value === d.properties.id)
          .map(r => r.endNode.value);
        
        const matchedSkills = requiredSkills.filter(s => devSkills.includes(s));
        const missingSkills = requiredSkills.filter(s => !devSkills.includes(s));
        const totalCount = requiredSkills.length;
        const matchedCount = matchedSkills.length;
        const matchPercentage = totalCount > 0 ? Math.round((matchedCount * 100) / totalCount) : 0;
        
        if (matchedCount > 0) {
          results.push({
            developerId: d.properties.id,
            name: d.properties.name,
            role: d.properties.role,
            location: d.properties.location,
            requiredSkills,
            matchedSkills,
            missingSkills,
            matchPercentage
          });
        }
      }
      results.sort((a, b) => b.matchPercentage - a.matchPercentage || a.name.localeCompare(b.name));
      return {
        records: results.map(r => new MockRecord(
          ['developerId', 'name', 'role', 'location', 'requiredSkills', 'matchedSkills', 'missingSkills', 'matchPercentage'],
          [r.developerId, r.name, r.role, r.location, r.requiredSkills, r.matchedSkills, r.missingSkills, r.matchPercentage]
        ))
      };
    }

    console.warn(`[MockDB] Unhandled query: ${queryStr}`);
    return { records: [] };
  }

  async close() {
    // No-op
  }
}

/**
 * Initializes the Neo4j driver and verifies the connection.
 */
export const initDriver = async () => {
  const usesPlaceholders = !uri || !password || !databaseName ||
    uri.includes('<your-instance-id>') ||
    password.includes('<your-secure-password>') ||
    databaseName.includes('<your-database-name>');
  
  if (usesPlaceholders) {
    console.log(' CognoDB/Neo4j credentials are not configured or use placeholders.');
    console.log('Falling back to local file-based mock database (server/data/graph.json).');
    isMock = true;
    isConnected = true;
    
    // Ensure mock DB is initialized
    loadMockDb();
    
    driver = {
      session: () => new MockSession(),
      close: async () => {},
      verifyConnectivity: async () => {}
    };
    return driver;
  }

  try {
    driver = neo4j.driver(
      uri,
      neo4j.auth.basic(username, password),
      {
        disableLosslessIntegers: true
      }
    );
    
    // Verify connection immediately
    await driver.verifyConnectivity();
    isConnected = true;
    isMock = false;
    console.log(` CognoDB Driver initialized & verified on: ${uri}`);
    return driver;
  } catch (error) {
    console.warn(' CognoDB connectivity verification failed:', error.message);
    console.log('🔌 Falling back to local file-based mock database (server/data/graph.json).');
    isMock = true;
    isConnected = true;
    
    // Ensure mock DB is initialized
    loadMockDb();
    
    driver = {
      session: () => new MockSession(),
      close: async () => {},
      verifyConnectivity: async () => {}
    };
    return driver;
  }
};

/**
 * Gets a session for executing queries.
 */
export const getSession = () => {
  if (isMock) {
    return new MockSession();
  }
  if (!databaseName) {
    throw new Error('Database name configuration (COGNODB_DATABASE) is missing. Please configure it rather than guessing.');
  }
  if (!driver) {
    throw new Error('Database connection is currently offline. Please configure COGNODB credentials.');
  }
  return driver.session({
    database: databaseName
  });
};

/**
 * Closes the database driver connection.
 */
export const closeDriver = async () => {
  if (driver) {
    await driver.close();
    driver = null;
    isConnected = false;
    console.log(' Closed CognoDB driver connection.');
  }
};

/**
 * Helper to check connection status
 */
export const checkConnection = async () => {
  if (isMock) {
    return { connected: true, mock: true };
  }
  if (!databaseName) {
    return { connected: false, error: 'COGNODB_DATABASE environment variable is missing.' };
  }
  if (!driver) return { connected: false, error: 'Driver not initialized' };
  try {
    await driver.verifyConnectivity();
    isConnected = true;
    return { connected: true };
  } catch (err) {
    isConnected = false;
    return { connected: false, error: err.message };
  }
};

export const getDriverStatus = () => ({
  isConnected,
  isMock,
  uri: isMock ? 'Local Mock Database (graph.json)' : (uri || 'Not Set')
});
