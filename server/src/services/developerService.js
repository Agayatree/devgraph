import { getSession } from '../config/database.js';

/**
 * Fetches all developers.
 */
export const getAllDevelopers = async () => {
  const session = getSession();
  try {
    const result = await session.run(
      `MATCH (d:Developer)
       RETURN d.id AS id, d.name AS name, d.role AS role, d.location AS location
       ORDER BY d.name ASC`
    );
    return result.records.map(record => ({
      id: record.get('id'),
      name: record.get('name'),
      role: record.get('role'),
      location: record.get('location')
    }));
  } finally {
    await session.close();
  }
};

/**
 * Fetches a single developer by ID.
 */
export const getDeveloperById = async (id) => {
  const session = getSession();
  try {
    const result = await session.run(
      `MATCH (d:Developer {id: $id})
       RETURN d.id AS id, d.name AS name, d.role AS role, d.location AS location`,
      { id }
    );
    if (result.records.length === 0) return null;
    const record = result.records[0];
    return {
      id: record.get('id'),
      name: record.get('name'),
      role: record.get('role'),
      location: record.get('location')
    };
  } finally {
    await session.close();
  }
};

/**
 * Fetches skills for a developer.
 */
export const getDeveloperSkills = async (id) => {
  const session = getSession();
  try {
    const result = await session.run(
      `MATCH (d:Developer {id: $id})-[:HAS_SKILL]->(s:Skill)
       RETURN s.name AS name
       ORDER BY s.name ASC`,
      { id }
    );
    return result.records.map(record => record.get('name'));
  } finally {
    await session.close();
  }
};

/**
 * Fetches projects and their technologies.
 */
export const getDeveloperProjects = async (id) => {
  const session = getSession();
  try {
    const result = await session.run(
      `MATCH (d:Developer {id: $id})-[:WORKED_ON]->(p:Project)
       OPTIONAL MATCH (p)-[:USES]->(t:Technology)
       RETURN p.id AS id, p.name AS name, p.description AS description, collect(t.name) AS technologies
       ORDER BY p.name ASC`,
      { id }
    );
    return result.records.map(record => ({
      id: record.get('id'),
      name: record.get('name'),
      description: record.get('description'),
      technologies: record.get('technologies')
    }));
  } finally {
    await session.close();
  }
};
