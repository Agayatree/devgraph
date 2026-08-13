// ==========================================
// DEVELOPER QUERIES
// ==========================================

// Get all developers
// Returns a list of all developer nodes
MATCH (d:Developer)
RETURN d.id AS id, d.name AS name, d.role AS role, d.location AS location
ORDER BY d.name ASC;

// Get developer by ID
// Returns details for a single developer matching the given id parameter
MATCH (d:Developer {id: $id})
RETURN d.id AS id, d.name AS name, d.role AS role, d.location AS location;

// Get developer skills
// Traverses the HAS_SKILL relationship to find all skills mapped to a developer
MATCH (d:Developer {id: $id})-[:HAS_SKILL]->(s:Skill)
RETURN s.name AS name
ORDER BY s.name ASC;

// Get developer projects
// Traverses the WORKED_ON relationship to retrieve projects worked on by the developer,
// and optionally lists the technologies used in each project
MATCH (d:Developer {id: $id})-[:WORKED_ON]->(p:Project)
OPTIONAL MATCH (p)-[:USES]->(t:Technology)
RETURN p.id AS id, p.name AS name, p.description AS description, collect(t.name) AS technologies
ORDER BY p.name ASC;
