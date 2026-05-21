const express = require('express');
const path = require('path');
const { Pool } = require('pg');

const app = express();
const port = process.env.PORT || 3000;

app.use(express.json());
app.use(express.static('public'));

// Memory storage for Credit level (no database yet)
let episodes = [
  { id: 1, season: 1, episode: 1, title: "Winter Is Coming", watched: false, rating: null },
  { id: 2, season: 1, episode: 2, title: "The Kingsroad", watched: false, rating: null },
  { id: 3, season: 1, episode: 3, title: "Lord Snow", watched: false, rating: null },
  { id: 4, season: 1, episode: 4, title: "Cripples, Bastards, and Broken Things", watched: false, rating: null },
  { id: 5, season: 1, episode: 5, title: "The Wolf and the Lion", watched: false, rating: null },
  { id: 6, season: 1, episode: 6, title: "A Golden Crown", watched: false, rating: null },
  { id: 7, season: 1, episode: 7, title: "You Win or You Die", watched: false, rating: null },
  { id: 8, season: 1, episode: 8, title: "The Pointy End", watched: false, rating: null },
  { id: 9, season: 1, episode: 9, title: "Baelor", watched: false, rating: null },
  { id: 10, season: 1, episode: 10, title: "Fire and Blood", watched: false, rating: null },
  { id: 11, season: 2, episode: 1, title: "The North Remembers", watched: false, rating: null },
  { id: 12, season: 2, episode: 2, title: "The Night Lands", watched: false, rating: null },
  { id: 13, season: 2, episode: 3, title: "What Is Dead May Never Die", watched: false, rating: null },
  { id: 14, season: 2, episode: 4, title: "Garden of Bones", watched: false, rating: null },
  { id: 15, season: 2, episode: 5, title: "The Ghost of Harrenhal", watched: false, rating: null },
  { id: 16, season: 2, episode: 6, title: "The Old Gods and the New", watched: false, rating: null },
  { id: 17, season: 2, episode: 7, title: "A Man Without Honor", watched: false, rating: null },
  { id: 18, season: 2, episode: 8, title: "The Prince of Winterfell", watched: false, rating: null },
  { id: 19, season: 2, episode: 9, title: "Blackwater", watched: false, rating: null },
  { id: 20, season: 2, episode: 10, title: "Valar Morghulis", watched: false, rating: null },
  { id: 21, season: 3, episode: 1, title: "Valar Dohaeris", watched: false, rating: null },
  { id: 22, season: 3, episode: 2, title: "Dark Wings, Dark Words", watched: false, rating: null },
  { id: 23, season: 3, episode: 3, title: "Walk of Punishment", watched: false, rating: null },
  { id: 24, season: 3, episode: 4, title: "And Now His Watch Is Ended", watched: false, rating: null },
  { id: 25, season: 3, episode: 5, title: "Kissed by Fire", watched: false, rating: null },
  { id: 26, season: 3, episode: 6, title: "The Climb", watched: false, rating: null },
  { id: 27, season: 3, episode: 7, title: "The Bear and the Maiden Fair", watched: false, rating: null },
  { id: 28, season: 3, episode: 8, title: "Second Sons", watched: false, rating: null },
  { id: 29, season: 3, episode: 9, title: "The Rains of Castamere", watched: false, rating: null },
  { id: 30, season: 3, episode: 10, title: "Mhysa", watched: false, rating: null },
  { id: 31, season: 4, episode: 1, title: "Two Swords", watched: false, rating: null },
  { id: 32, season: 4, episode: 2, title: "The Lion and the Rose", watched: false, rating: null },
  { id: 33, season: 4, episode: 3, title: "Breaker of Chains", watched: false, rating: null },
  { id: 34, season: 4, episode: 4, title: "Oathkeeper", watched: false, rating: null },
  { id: 35, season: 4, episode: 5, title: "First of His Name", watched: false, rating: null },
  { id: 36, season: 4, episode: 6, title: "The Laws of Gods and Men", watched: false, rating: null },
  { id: 37, season: 4, episode: 7, title: "Mockingbird", watched: false, rating: null },
  { id: 38, season: 4, episode: 8, title: "The Mountain and the Viper", watched: false, rating: null },
  { id: 39, season: 4, episode: 9, title: "The Watchers on the Wall", watched: false, rating: null },
  { id: 40, season: 4, episode: 10, title: "The Children", watched: false, rating: null }
];

// API Routes
app.get('/api/episodes', (req, res) => {
  res.json(episodes);
});

app.post('/api/toggle/:id', (req, res) => {
  const id = parseInt(req.params.id);
  const episode = episodes.find(e => e.id === id);
  if (episode) {
    episode.watched = !episode.watched;
    res.json({ success: true, watched: episode.watched });
  } else {
    res.status(404).json({ error: 'Episode not found' });
  }
});

app.post('/api/rate/:id', (req, res) => {
  const id = parseInt(req.params.id);
  const { rating } = req.body;
  const episode = episodes.find(e => e.id === id);
  if (episode) {
    episode.rating = rating;
    res.json({ success: true });
  } else {
    res.status(404).json({ error: 'Episode not found' });
  }
});

app.listen(port, () => {
  console.log(`Server running on http://localhost:${port}`);
});