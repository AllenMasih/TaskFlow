const router = require("express").Router();
const { pool } = require("../models/db");
const { authenticate, isProjectAdmin } = require("../middleware/auth");

// Get all projects for current user
router.get("/", authenticate, async (req, res) => {
  try {
    const result = await pool.query(
      `
      SELECT p.*, u.name as owner_name,
        (SELECT COUNT(*) FROM tasks t WHERE t.project_id = p.id) as task_count,
        (SELECT COUNT(*) FROM tasks t WHERE t.project_id = p.id AND t.status = 'done') as done_count,
        pm.role as my_role
      FROM projects p
      JOIN users u ON p.owner_id = u.id
      LEFT JOIN project_members pm ON pm.project_id = p.id AND pm.user_id = $1
      WHERE p.owner_id = $1 OR pm.user_id = $1
      ORDER BY p.created_at DESC
    `,
      [req.user.id],
    );
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Create project
router.post("/", authenticate, async (req, res) => {
  const { name, description } = req.body;
  if (!name) return res.status(400).json({ error: "Name required" });
  try {
    const result = await pool.query(
      "INSERT INTO projects (name, description, owner_id) VALUES ($1,$2,$3) RETURNING *",
      [name, description, req.user.id],
    );
    // Add owner as admin member
    await pool.query(
      "INSERT INTO project_members (project_id, user_id, role) VALUES ($1,$2,$3) ON CONFLICT DO NOTHING",
      [result.rows[0].id, req.user.id, "admin"],
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get single project with members
router.get("/:id", authenticate, async (req, res) => {
  try {
    const project = await pool.query(
      `
      SELECT p.*, u.name as owner_name FROM projects p
      JOIN users u ON p.owner_id = u.id WHERE p.id = $1
    `,
      [req.params.id],
    );
    if (!project.rows[0]) return res.status(404).json({ error: "Not found" });

    const members = await pool.query(
      `
      SELECT u.id, u.name, u.email, pm.role FROM project_members pm
      JOIN users u ON pm.user_id = u.id WHERE pm.project_id = $1
    `,
      [req.params.id],
    );

    res.json({ ...project.rows[0], members: members.rows });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Update project
router.put("/:projectId", authenticate, isProjectAdmin, async (req, res) => {
  const { name, description } = req.body;
  try {
    const result = await pool.query(
      "UPDATE projects SET name=$1, description=$2 WHERE id=$3 RETURNING *",
      [name, description, req.params.projectId],
    );
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Delete project
router.delete("/:projectId", authenticate, isProjectAdmin, async (req, res) => {
  try {
    await pool.query("DELETE FROM projects WHERE id = $1", [
      req.params.projectId,
    ]);
    res.json({ message: "Deleted" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Add member
router.post(
  "/:projectId/members",
  authenticate,
  isProjectAdmin,
  async (req, res) => {
    const { email, role = "member" } = req.body;
    try {
      const user = await pool.query("SELECT id FROM users WHERE email = $1", [
        email,
      ]);
      if (!user.rows[0])
        return res.status(404).json({ error: "User not found" });

      await pool.query(
        "INSERT INTO project_members (project_id, user_id, role) VALUES ($1,$2,$3) ON CONFLICT (project_id, user_id) DO UPDATE SET role = $3",
        [req.params.projectId, user.rows[0].id, role],
      );
      res.json({ message: "Member added" });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  },
);

// Remove member
router.delete(
  "/:projectId/members/:userId",
  authenticate,
  isProjectAdmin,
  async (req, res) => {
    try {
      await pool.query(
        "DELETE FROM project_members WHERE project_id = $1 AND user_id = $2",
        [req.params.projectId, req.params.userId],
      );
      res.json({ message: "Member removed" });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  },
);

module.exports = router;
