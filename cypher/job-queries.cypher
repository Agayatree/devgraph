// ==========================================
// JOB QUERIES
// ==========================================

// Get all jobs
// Returns all jobs, their posting company name and details
MATCH (j:Job)-[:POSTED_BY]->(c:Company)
RETURN j.id AS id, j.title AS title, j.type AS type, j.location AS location, c.name AS companyName, c.id AS companyId
ORDER BY j.title ASC;

// Get job by ID
// Returns details for a single job and its posting company
MATCH (j:Job {id: $id})-[:POSTED_BY]->(c:Company)
RETURN j.id AS id, j.title AS title, j.type AS type, j.location AS location, c.name AS companyName, c.id AS companyId;

// Get job required skills
// Traverses the REQUIRES relationship to list all skills required for the job
MATCH (j:Job {id: $id})-[:REQUIRES]->(s:Skill)
RETURN s.name AS name
ORDER BY s.name ASC;
