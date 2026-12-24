// Frontend: praat met de Feathers server via een socket (real-time)

// io() zonder url = dezelfde server als deze pagina
const socket = io()
const client = feathers()
client.configure(feathers.socketio(socket))
// de login onthoudt het token in localStorage
client.configure(feathers.authentication())

let ingelogdeUser = null

// een fout tonen; bij een validatiefout staat de uitleg in error.data
function toonFout(error) {
  let tekst = error.message
  if (error.data && error.data.length > 0) {
    tekst = error.data[0].instancePath + ' ' + error.data[0].message
  }
  document.getElementById('fout').textContent = tekst
}

function wisFout() {
  document.getElementById('fout').textContent = ''
}

function isAdmin() {
  return ingelogdeUser.permissions && ingelogdeUser.permissions.includes('admin')
}

// toon de login-pagina of de film-pagina
function toonLoginPagina() {
  document.getElementById('login-pagina').hidden = false
  document.getElementById('film-pagina').hidden = true
}

async function toonFilmPagina() {
  document.getElementById('login-pagina').hidden = true
  document.getElementById('film-pagina').hidden = false
  let wie = ingelogdeUser.email
  if (isAdmin()) {
    wie = wie + ' (admin)'
  }
  document.getElementById('wie').textContent = wie
  await laadFilms()
}

async function login() {
  wisFout()
  try {
    const result = await client.authenticate({
      strategy: 'local',
      email: document.getElementById('email').value,
      password: document.getElementById('password').value
    })
    ingelogdeUser = result.user
    await toonFilmPagina()
  } catch (error) {
    toonFout(error)
  }
}

async function registreer() {
  wisFout()
  try {
    await client.service('users').create({
      email: document.getElementById('email').value,
      password: document.getElementById('password').value
    })
    // na het registreren meteen inloggen
    await login()
  } catch (error) {
    toonFout(error)
  }
}

async function logout() {
  await client.logout()
  ingelogdeUser = null
  toonLoginPagina()
}

// alle films ophalen en tonen (gewone user: eigen films, admin: alle films)
async function laadFilms() {
  const result = await client.service('films').find({
    query: { $sort: { titel: 1 }, $limit: 50 }
  })
  const lijst = document.getElementById('films')
  lijst.innerHTML = ''
  for (let i = 0; i < result.data.length; i++) {
    lijst.appendChild(maakRij(result.data[i]))
  }
}

// 1 film in de lijst: tekst, score aanpassen en (admin) verwijderen
function maakRij(film) {
  const li = document.createElement('li')

  const tekst = document.createElement('span')
  tekst.textContent = film.titel + ' (' + film.jaar + ') - score ' + film.score + '/10 '
  li.appendChild(tekst)

  const scoreInput = document.createElement('input')
  scoreInput.type = 'number'
  scoreInput.value = film.score
  li.appendChild(scoreInput)

  const opslaan = document.createElement('button')
  opslaan.textContent = 'Score opslaan'
  opslaan.addEventListener('click', function () {
    pasScoreAan(film._id, scoreInput.value)
  })
  li.appendChild(opslaan)

  if (isAdmin()) {
    const verwijder = document.createElement('button')
    verwijder.textContent = 'Verwijderen'
    verwijder.addEventListener('click', function () {
      verwijderFilm(film._id)
    })
    li.appendChild(verwijder)
  }
  return li
}

async function voegFilmToe() {
  wisFout()
  try {
    await client.service('films').create({
      titel: document.getElementById('titel').value,
      jaar: Number(document.getElementById('jaar').value),
      score: Number(document.getElementById('score').value)
    })
    document.getElementById('titel').value = ''
    document.getElementById('jaar').value = ''
    document.getElementById('score').value = ''
    await laadFilms()
  } catch (error) {
    toonFout(error)
  }
}

async function pasScoreAan(id, score) {
  wisFout()
  try {
    await client.service('films').patch(id, { score: Number(score) })
    await laadFilms()
  } catch (error) {
    toonFout(error)
  }
}

async function verwijderFilm(id) {
  wisFout()
  try {
    await client.service('films').remove(id)
    await laadFilms()
  } catch (error) {
    toonFout(error)
  }
}

// SOCKETS: de server stuurt een event als een film verandert
// -> lijst opnieuw laden, zonder de pagina te verversen
function toonMelding(tekst) {
  document.getElementById('melding').textContent = 'Live: ' + tekst
  laadFilms()
}

client.service('films').on('created', function (film) {
  toonMelding('film toegevoegd: ' + film.titel)
})
client.service('films').on('patched', function (film) {
  toonMelding('film aangepast: ' + film.titel)
})
client.service('films').on('removed', function (film) {
  toonMelding('film verwijderd: ' + film.titel)
})

// bij het openen van de pagina: is er nog een token? dan meteen ingelogd
async function start() {
  try {
    const result = await client.reAuthenticate()
    ingelogdeUser = result.user
    await toonFilmPagina()
  } catch (error) {
    toonLoginPagina()
  }
}

start()