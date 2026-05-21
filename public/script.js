let episodes = [];

async function loadEpisodes() {
    const response = await fetch('/api/episodes');
    episodes = await response.json();
    render();
}

async function toggleWatched(id) {
    const response = await fetch(`/api/toggle/${id}`, { method: 'POST' });
    const result = await response.json();
    if (result.success) {
        const episode = episodes.find(e => e.id === id);
        episode.watched = result.watched;
        render();
    }
}

async function setRating(id, rating) {
    // If clicking the same star that's already active, cancel it (set to null)
    const episode = episodes.find(e => e.id === id);
    const newRating = (episode.rating === rating) ? null : rating;
    
    const response = await fetch(`/api/rate/${id}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ rating: newRating })
    });
    const result = await response.json();
    if (result.success) {
        episode.rating = newRating;
        render();
    }
}

let collapsedSeasons = {};

function toggleSeason(season) {
    collapsedSeasons[season] = !collapsedSeasons[season];
    render();
}

function render() {
    const container = document.getElementById('episodes-container');
    const seasons = {};
    
    episodes.forEach(ep => {
        if (!seasons[ep.season]) seasons[ep.season] = [];
        seasons[ep.season].push(ep);
    });
    
    let html = '';
    for (let season in seasons) {
        const isCollapsed = collapsedSeasons[season] || false;
        const arrowClass = isCollapsed ? 'collapsed' : '';
        
        html += `
            <div class="season">
                <div class="season-header" onclick="toggleSeason(${season})">
                    <h2>Season ${season}</h2>
                    <span class="arrow ${arrowClass}">▼</span>
                </div>
                <div class="season-content ${isCollapsed ? 'collapsed' : ''}">
        `;
        
        seasons[season].forEach(ep => {
            const watchedClass = ep.watched ? 'watched' : '';
            const checkedAttr = ep.watched ? 'checked' : '';
            
            let starsHtml = '';
            for (let i = 1; i <= 5; i++) {
                const activeClass = (ep.rating !== null && ep.rating >= i) ? 'active' : '';
                starsHtml += `<span class="star ${activeClass}" data-id="${ep.id}" data-rating="${i}">★</span>`;
            }
            
            html += `
                <div class="episode ${watchedClass}" data-id="${ep.id}">
                    <span class="episode-number">E${ep.episode}</span>
                    <span class="episode-title">${ep.title}</span>
                    <input type="checkbox" class="checkbox" ${checkedAttr} data-id="${ep.id}">
                    <div class="stars">${starsHtml}</div>
                </div>
            `;
        });
        
        html += `</div></div>`;
    }
    
    container.innerHTML = html;
    
    const watchedCount = episodes.filter(e => e.watched).length;
    document.getElementById('watched-count').textContent = watchedCount;
    document.getElementById('total-count').textContent = episodes.length;
    
    document.querySelectorAll('.checkbox').forEach(cb => {
        cb.addEventListener('change', (e) => {
            e.stopPropagation();
            toggleWatched(parseInt(cb.dataset.id));
        });
    });
    
    document.querySelectorAll('.star').forEach(star => {
        star.addEventListener('click', (e) => {
            e.stopPropagation();
            const id = parseInt(star.dataset.id);
            const rating = parseInt(star.dataset.rating);
            setRating(id, rating);
        });
    });
}

loadEpisodes();