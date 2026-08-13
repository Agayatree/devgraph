// ==========================================
// MATCHING AND TRAVERSAL QUERIES
// ==========================================

// Get all skills with count of developers possessing them
// Used for displaying the skills breakdown in the Skills list
MATCH (s:Skill)
OPTIONAL MATCH (d:Developer)-[:HAS_SKILL]->(s)
RETURN s.name AS name, count(d) AS developerCount
ORDER BY developerCount DESC, s.name ASC;

// Get dashboard statistics
// Aggregates counts of all main nodes in the graph in a single query
MATCH (d:Developer) WITH count(d) AS totalDevelopers
MATCH (s:Skill) WITH totalDevelopers, count(s) AS totalSkills
MATCH (j:Job) WITH totalDevelopers, totalSkills, count(j) AS totalJobs
MATCH (c:Company) RETURN totalDevelopers, totalSkills, totalJobs, count(c) AS totalCompanies;

// Developer -> Skill -> Job matching (Multi-hop traversal)
// Finds jobs that share skills with the developer by traversing through matching skills
// to companies posting those jobs.
MATCH (d:Developer {id: $developerId})-[:HAS_SKILL]->(s:Skill)<-[:REQUIRES]-(j:Job)-[:POSTED_BY]->(c:Company)
RETURN DISTINCT
  j.id AS jobId,
  j.title AS title,
  j.type AS type,
  j.location AS location,
  c.name AS company,
  collect(DISTINCT s.name) AS matchedSkills
ORDER BY size(matchedSkills) DESC, title ASC;

// Detailed Skill Gap Analysis for a single Developer and Job
// Compares developer skills against job requirements to calculate match percentages,
// matched skills, and missing skills.
MATCH (d:Developer {id: $developerId})
OPTIONAL MATCH (d)-[:HAS_SKILL]->(ds:Skill)
WITH collect(ds.name) AS devSkills
MATCH (j:Job {id: $jobId})-[:POSTED_BY]->(c:Company)
MATCH (j)-[:REQUIRES]->(reqSkill:Skill)
WITH j, c, devSkills, collect(reqSkill.name) AS requiredSkills
WITH j, c, requiredSkills,
     [skill IN requiredSkills WHERE skill IN devSkills] AS matchedSkills
WITH j, c, requiredSkills, matchedSkills,
     [skill IN requiredSkills WHERE NOT skill IN matchedSkills] AS missingSkills
WITH j, c, requiredSkills, matchedSkills, missingSkills,
     size(matchedSkills) AS matchedCount, size(requiredSkills) AS totalCount
WITH j, c, requiredSkills, matchedSkills, missingSkills,
     CASE WHEN totalCount > 0 THEN (toInteger(matchedCount) * 100) / totalCount ELSE 0 END AS matchPercentage
RETURN j.id AS jobId, j.title AS title, j.type AS type, j.location AS location,
       c.name AS company, requiredSkills, matchedSkills, missingSkills, matchPercentage;
