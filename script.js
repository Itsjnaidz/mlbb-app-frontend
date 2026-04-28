// script.js

// IMPORTANT: This URL needs to be updated if you change your deployment.
const API_URL = 'https://sia-junaid-29.onrender.com';

document.addEventListener('DOMContentLoaded', () => {
  // Initial load of all heroes
  fetchAndDisplayHeroes();

  // Connect the form submission
  const addHeroForm = document.getElementById('add-hero-form');
  addHeroForm.addEventListener('submit', handleAddHero);

  // Connect the Refresh Button
  const refreshBtn = document.getElementById('refresh-btn');
  refreshBtn.addEventListener('click', fetchAndDisplayHeroes);

  // Connect the Search Input Field
  const searchInput = document.getElementById('search-input');
  searchInput.addEventListener('input', handleSearch);
});

// Main function to fetch all heroes and display them
async function fetchAndDisplayHeroes() {
  try {
    const response = await fetch(`${API_URL}/heroes`);
    if (!response.ok) {
      throw new Error(`API request failed with status ${response.status}`);
    }
    const heroes = await response.json();
    renderHeroes(heroes);
  } catch (error) {
    console.error('Error fetching heroes:', error);
    document.getElementById('hero-list').innerHTML =
      '<p class="error">❌ Failed to load heroes. Is the server running?</p>';
  }
}

// Renders the list of heroes to the DOM
function renderHeroes(heroes) {
  const heroList = document.getElementById('hero-list');
  heroList.innerHTML = '';

  if (heroes.length === 0) {
    heroList.innerHTML = '<p class="loading">No heroes found.</p>';
    return;
  }

  heroes.forEach((hero) => {
    const heroCard = document.createElement('div');
    heroCard.className = 'hero-card';
    heroCard.id = `hero-card-${hero.id}`;
    const roleClass =
      'role-' +
      (hero.role ? hero.role.toLowerCase().replace('/', '-') : 'default');

    heroCard.innerHTML = `
            <h3>${hero.name}</h3>
            <p><strong>Role:</strong> ${hero.role || 'N/A'}</p>
            <p><strong>Lane:</strong> ${hero.lane || 'N/A'}</p>
            <p><strong>Specialty:</strong> ${
              hero.specialty || 'Not specified'
            }</p>
            <p><strong>Released:</strong> ${hero.release_year || 'Unknown'}</p>
            <span class="role-badge ${roleClass}">${hero.role || 'N/A'}</span>
            <div class="card-actions">
                <button class="update-btn">✏️ Edit</button>
                <button class="delete-btn">🗑️ Delete</button>
            </div>
        `;

    // Connect the Edit button
    heroCard.querySelector('.update-btn').addEventListener('click', () => {
      handleEditHero(hero);
    });

    // Connect the Delete button
    heroCard.querySelector('.delete-btn').addEventListener('click', () => {
      handleDeleteHero(hero.id, hero.name);
    });

    heroList.appendChild(heroCard);
  });
}

// Handles the form submission for adding a new hero
async function handleAddHero(event) {
  event.preventDefault();

  const newHeroData = {
    name: document.getElementById('name').value,
    role: document.getElementById('role').value,
    lane: document.getElementById('lane').value,
    specialty: document.getElementById('specialty').value,
  };

  try {
    const response = await fetch(`${API_URL}/heroes`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(newHeroData),
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(
        errorData.message || `API request failed with status ${response.status}`
      );
    }

    event.target.reset();
    fetchAndDisplayHeroes();
  } catch (error) {
    console.error('Error adding hero:', error);
    alert(`Failed to add hero: ${error.message}`);
  }
}

// Handles the search input
async function handleSearch(event) {
  const searchTerm = event.target.value.trim();

  if (searchTerm === '') {
    fetchAndDisplayHeroes();
    return;
  }

  try {
    const response = await fetch(
      `${API_URL}/search?name=${encodeURIComponent(searchTerm)}`
    );

    if (!response.ok) {
      throw new Error(`Search request failed: ${response.status}`);
    }

    const filteredHeroes = await response.json();
    renderHeroes(filteredHeroes);
  } catch (error) {
    console.error('Search error:', error);
    document.getElementById('hero-list').innerHTML =
      '<p class="error">❌ Search failed. Please try again.</p>';
  }
}

// --- NEW: Opens an inline edit form inside the hero card ---
function handleEditHero(hero) {
  const heroCard = document.getElementById(`hero-card-${hero.id}`);

  // Replace the card content with an edit form
  heroCard.innerHTML = `
        <h3>✏️ Editing: ${hero.name}</h3>

        <div class="edit-form">
            <label for="edit-role-${hero.id}">Role</label>
            <select id="edit-role-${hero.id}">
                <option value="Tank" ${
                  hero.role === 'Tank' ? 'selected' : ''
                }>Tank</option>
                <option value="Fighter" ${
                  hero.role === 'Fighter' ? 'selected' : ''
                }>Fighter</option>
                <option value="Assassin" ${
                  hero.role === 'Assassin' ? 'selected' : ''
                }>Assassin</option>
                <option value="Mage" ${
                  hero.role === 'Mage' ? 'selected' : ''
                }>Mage</option>
                <option value="Marksman" ${
                  hero.role === 'Marksman' ? 'selected' : ''
                }>Marksman</option>
                <option value="Support" ${
                  hero.role === 'Support' ? 'selected' : ''
                }>Support</option>
            </select>

            <label for="edit-lane-${hero.id}">Lane</label>
            <select id="edit-lane-${hero.id}">
                <option value="EXP" ${
                  hero.lane === 'EXP' ? 'selected' : ''
                }>EXP Lane</option>
                <option value="Mid" ${
                  hero.lane === 'Mid' ? 'selected' : ''
                }>Mid Lane</option>
                <option value="Gold" ${
                  hero.lane === 'Gold' ? 'selected' : ''
                }>Gold Lane</option>
                <option value="Roam" ${
                  hero.lane === 'Roam' ? 'selected' : ''
                }>Roam</option>
                <option value="Jungle" ${
                  hero.lane === 'Jungle' ? 'selected' : ''
                }>Jungle</option>
            </select>

            <label for="edit-specialty-${hero.id}">Specialty</label>
            <input type="text" id="edit-specialty-${hero.id}" value="${
    hero.specialty || ''
  }">

            <label for="edit-year-${hero.id}">Release Year</label>
            <input type="number" id="edit-year-${hero.id}" value="${
    hero.release_year || 2024
  }">

            <div class="edit-form-buttons">
                <button class="save-btn">💾 Save</button>
                <button class="cancel-btn">❌ Cancel</button>
            </div>
        </div>
    `;

  // Connect Save button
  heroCard.querySelector('.save-btn').addEventListener('click', () => {
    handleSaveHero(hero.id);
  });

  // Connect Cancel button — just re-renders the list
  heroCard.querySelector('.cancel-btn').addEventListener('click', () => {
    fetchAndDisplayHeroes();
  });
}

// --- NEW: Saves the edited hero data using PUT ---
async function handleSaveHero(id) {
  const updatedData = {
    role: document.getElementById(`edit-role-${id}`).value,
    lane: document.getElementById(`edit-lane-${id}`).value,
    specialty: document.getElementById(`edit-specialty-${id}`).value,
    release_year: parseInt(document.getElementById(`edit-year-${id}`).value),
  };

  try {
    const response = await fetch(`${API_URL}/heroes/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(updatedData),
    });

    if (!response.ok) {
      throw new Error(`Update failed: ${response.status}`);
    }

    const updatedHero = await response.json();
    alert(`✅ Hero "${updatedHero.name}" updated successfully!`);
    fetchAndDisplayHeroes();
  } catch (error) {
    console.error('Error updating hero:', error);
    alert(`❌ Failed to update hero: ${error.message}`);
  }
}

// --- NEW: Deletes a hero using DELETE ---
async function handleDeleteHero(id, name) {
  if (!confirm(`Are you sure you want to delete "${name}"?`)) return;

  try {
    const response = await fetch(`${API_URL}/heroes/${id}`, {
      method: 'DELETE',
    });

    if (!response.ok) {
      throw new Error(`Delete failed: ${response.status}`);
    }

    const result = await response.json();
    alert(`✅ ${result.message}`);
    fetchAndDisplayHeroes();
  } catch (error) {
    console.error('Error deleting hero:', error);
    alert(`❌ Failed to delete hero: ${error.message}`);
  }
}
