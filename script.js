// script.js - client-side logic to fetch GitHub user and repos and display them
const searchBtn = document.getElementById('searchBtn');
const randomBtn = document.getElementById('randomBtn');
const usernameInput = document.getElementById('usernameInput');
const profileArea = document.getElementById('profileArea');
const loader = document.getElementById('loader');
const msg = document.getElementById('msg');

const exampleUsers = [
  'octocat', 'torvalds', 'gaearon', 'yyx990803', 'sindresorhus', 'getify', 'fabpot', 'addyosmani'
];

function showLoader(show = true) {
  loader.style.display = show ? 'block' : 'none';
}

function showMsg(text = '', isError = true) {
  if (!text) { msg.style.display = 'none'; return; }
  msg.style.display = 'block';
  msg.textContent = text;
  msg.className = 'form-text ' + (isError ? 'text-danger' : 'text-success');
}

async function fetchJSON(url) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`HTTP ${res.status} - ${res.statusText}`);
  return await res.json();
}

function createProfileCard(user, repos) {
  const createdDate = new Date(user.created_at).toLocaleDateString();
  const displayName = user.name || user.login;
  const bio = user.bio || '';
  const website = user.blog ? user.blog : '';
  const location = user.location ? user.location : '';
  const twitter = user.twitter_username ? ('https://twitter.com/' + user.twitter_username) : '';

  // repos HTML
  const reposHtml = (repos || []).slice(0, 10).map(r => {
    const desc = r.description ? `<div class="small text-muted">${r.description}</div>` : '';
    return `
      <li class="list-group-item">
        <div class="d-flex justify-content-between align-items-start">
          <div>
            <a href="${r.html_url}" target="_blank" class="fw-semibold">${r.name}</a>
            ${desc}
            <div class="small-muted">⭐ ${r.stargazers_count} — Forks: ${r.forks_count} — ${r.language || '—'}</div>
          </div>
          <div class="ms-3 small text-end text-muted">${new Date(r.pushed_at).toLocaleDateString()}</div>
        </div>
      </li>`;
  }).join('');

  const html = `
  <div class="col-md-10">
    <div class="card mb-4 shadow-sm">
      <div class="card-body">
        <div class="row g-3">
          <div class="col-auto text-center">
            <img src="${user.avatar_url}" alt="${user.login}" class="card-avatar" />
            <div class="mt-2">
              <a href="${user.html_url}" target="_blank" class="btn btn-sm btn-outline-primary mt-2">View on GitHub</a>
            </div>
          </div>

          <div class="col">
            <h3 class="mb-0">${displayName} <span class="small text-muted">(${user.login})</span></h3>
            <p class="small-muted">${bio}</p>

            <div class="row text-center text-sm-start">
              <div class="col-6 col-md-3">
                <div class="fw-bold">${user.public_repos}</div>
                <div class="small-muted">Repositories</div>
              </div>
              <div class="col-6 col-md-3">
                <div class="fw-bold">${user.followers}</div>
                <div class="small-muted">Followers</div>
              </div>
              <div class="col-6 col-md-3">
                <div class="fw-bold">${user.following}</div>
                <div class="small-muted">Following</div>
              </div>
              <div class="col-6 col-md-3">
                <div class="fw-bold">${createdDate}</div>
                <div class="small-muted">Joined</div>
              </div>
            </div>

            <div class="mt-3">
              ${location ? '<span class="me-3 small-muted">📍 ' + location + '</span>' : ''}
              ${website ? '<a class="me-3 small-muted" href="' + (website.startsWith('http') ? website : 'https://' + website) + '" target="_blank">🔗 Website</a>' : ''}
              ${twitter ? '<a class="me-3 small-muted" href="' + twitter + '" target="_blank">🐦 Twitter</a>' : ''}
            </div>
          </div>
        </div>
      </div>

      <div class="card-footer">
        <h6 class="mb-2">Top repositories</h6>
        <ul class="list-group repo-list">
          ${reposHtml || '<li class="list-group-item small-muted">No public repositories found.</li>'}
        </ul>
      </div>
    </div>
  </div>
  `;
  return html;
}

async function searchUser(username) {
  profileArea.innerHTML = '';
  showMsg('');
  if (!username || !username.trim()) {
    showMsg('Please enter a GitHub username.');
    return;
  }
  username = username.trim();
  showLoader(true);
  try {
    // Fetch user
    const user = await fetchJSON(`https://api.github.com/users/${encodeURIComponent(username)}`);
    // Fetch repos sorted by pushed date (recent activity) or by stargazers
    const repos = await fetchJSON(`https://api.github.com/users/${encodeURIComponent(username)}/repos?per_page=100&sort=updated`);
    const html = createProfileCard(user, repos);
    profileArea.innerHTML = html;
  } catch (err) {
    if (err.message.includes('404')) showMsg('User not found. Check the username and try again.');
    else if (err.message.includes('403')) showMsg('GitHub API rate limit exceeded. Try again later or authenticate with a token (not implemented in this demo).');
    else showMsg('Error: ' + err.message);
  } finally {
    showLoader(false);
  }
}

searchBtn.addEventListener('click', () => searchUser(usernameInput.value));
usernameInput.addEventListener('keydown', (e) => { if (e.key === 'Enter') searchUser(usernameInput.value); });
randomBtn.addEventListener('click', () => {
  const pick = exampleUsers[Math.floor(Math.random() * exampleUsers.length)];
  usernameInput.value = pick;
  searchUser(pick);
});

/* Optionally: load a default example on first open
window.addEventListener('load', () => {
  setTimeout(() => {
    usernameInput.value = 'octocat';
    searchUser('octocat');
  }, 350);
}); -*/
