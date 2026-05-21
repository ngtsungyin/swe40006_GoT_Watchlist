const express = require('express');
const path = require('path');
const { Pool } = require('pg');

const app = express();
const port = process.env.PORT || 3000;

app.use(express.json());
app.use(express.static('public'));

// Database connection
const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    ssl: { rejectUnauthorized: false }
});

// Create tables if they don't exist
async function initDatabase() {
    try {
        await pool.query(`
            CREATE TABLE IF NOT EXISTS episodes (
                id INTEGER PRIMARY KEY,
                season INTEGER NOT NULL,
                episode INTEGER NOT NULL,
                title TEXT NOT NULL,
                watched BOOLEAN DEFAULT FALSE,
                rating INTEGER
            )
        `);
        
        // Check if episodes table is empty
        const result = await pool.query('SELECT COUNT(*) FROM episodes');
        if (parseInt(result.rows[0].count) === 0) {
            // Insert all episodes
            const episodes = [
                { id: 1, season: 1, episode: 1, title: "Winter Is Coming" },
                { id: 2, season: 1, episode: 2, title: "The Kingsroad" },
                { id: 3, season: 1, episode: 3, title: "Lord Snow" },
                { id: 4, season: 1, episode: 4, title: "Cripples, Bastards, and Broken Things" },
                { id: 5, season: 1, episode: 5, title: "The Wolf and the Lion" },
                { id: 6, season: 1, episode: 6, title: "A Golden Crown" },
                { id: 7, season: 1, episode: 7, title: "You Win or You Die" },
                { id: 8, season: 1, episode: 8, title: "The Pointy End" },
                { id: 9, season: 1, episode: 9, title: "Baelor" },
                { id: 10, season: 1, episode: 10, title: "Fire and Blood" },
                { id: 11, season: 2, episode: 1, title: "The North Remembers" },
                { id: 12, season: 2, episode: 2, title: "The Night Lands" },
                { id: 13, season: 2, episode: 3, title: "What Is Dead May Never Die" },
                { id: 14, season: 2, episode: 4, title: "Garden of Bones" },
                { id: 15, season: 2, episode: 5, title: "The Ghost of Harrenhal" },
                { id: 16, season: 2, episode: 6, title: "The Old Gods and the New" },
                { id: 17, season: 2, episode: 7, title: "A Man Without Honor" },
                { id: 18, season: 2, episode: 8, title: "The Prince of Winterfell" },
                { id: 19, season: 2, episode: 9, title: "Blackwater" },
                { id: 20, season: 2, episode: 10, title: "Valar Morghulis" },
                { id: 21, season: 3, episode: 1, title: "Valar Dohaeris" },
                { id: 22, season: 3, episode: 2, title: "Dark Wings, Dark Words" },
                { id: 23, season: 3, episode: 3, title: "Walk of Punishment" },
                { id: 24, season: 3, episode: 4, title: "And Now His Watch Is Ended" },
                { id: 25, season: 3, episode: 5, title: "Kissed by Fire" },
                { id: 26, season: 3, episode: 6, title: "The Climb" },
                { id: 27, season: 3, episode: 7, title: "The Bear and the Maiden Fair" },
                { id: 28, season: 3, episode: 8, title: "Second Sons" },
                { id: 29, season: 3, episode: 9, title: "The Rains of Castamere" },
                { id: 30, season: 3, episode: 10, title: "Mhysa" },
                { id: 31, season: 4, episode: 1, title: "Two Swords" },
                { id: 32, season: 4, episode: 2, title: "The Lion and the Rose" },
                { id: 33, season: 4, episode: 3, title: "Breaker of Chains" },
                { id: 34, season: 4, episode: 4, title: "Oathkeeper" },
                { id: 35, season: 4, episode: 5, title: "First of His Name" },
                { id: 36, season: 4, episode: 6, title: "The Laws of Gods and Men" },
                { id: 37, season: 4, episode: 7, title: "Mockingbird" },
                { id: 38, season: 4, episode: 8, title: "The Mountain and the Viper" },
                { id: 39, season: 4, episode: 9, title: "The Watchers on the Wall" },
                { id: 40, season: 4, episode: 10, title: "The Children" }
            ];
            
            for (const ep of episodes) {
                await pool.query(
                    'INSERT INTO episodes (id, season, episode, title, watched, rating) VALUES ($1, $2, $3, $4, $5, $6)',
                    [ep.id, ep.season, ep.episode, ep.title, false, null]
                );
            }
            console.log('Inserted all episodes');
        }
        
        console.log('Database initialized');
    } catch (err) {
        console.error('Database init error:', err.message);
    }
}

// API Routes (now using database)
app.get('/api/episodes', async (req, res) => {
    try {
        const result = await pool.query('SELECT * FROM episodes ORDER BY id');
        res.json(result.rows);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.post('/api/toggle/:id', async (req, res) => {
    const id = parseInt(req.params.id);
    try {
        const current = await pool.query('SELECT watched FROM episodes WHERE id = $1', [id]);
        const newWatched = !current.rows[0].watched;
        await pool.query('UPDATE episodes SET watched = $1 WHERE id = $2', [newWatched, id]);
        res.json({ success: true, watched: newWatched });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.post('/api/rate/:id', async (req, res) => {
    const id = parseInt(req.params.id);
    const { rating } = req.body;
    try {
        await pool.query('UPDATE episodes SET rating = $1 WHERE id = $2', [rating, id]);
        res.json({ success: true });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Initialize database then start server
initDatabase().then(() => {
    app.listen(port, () => {
        console.log(`Server running on port ${port}`);
    });
});