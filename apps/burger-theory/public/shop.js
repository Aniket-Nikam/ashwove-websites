const $ = (s) => document.querySelector(s)
const products = [
  [
    'Double Theory',
    'Two smashed beef patties, melted cheddar, tomato and crisp greens on a toasted sesame roll.',
    850,
    'double',
    'Burgers',
  ],
  [
    'Golden Bird',
    'Crispy chicken, tomato and hot honey mayo on a flour-dusted bun, served with fries.',
    795,
    'bird',
    'Burgers',
  ],
  [
    'Bacon Club',
    'Smoky bacon, beef, cheddar and shredded lettuce, tucked into a sesame bun.',
    775,
    'bacon',
    'Burgers',
  ],
  [
    'Sea Fries',
    'Thick-cut potatoes fried twice for a crisp shell, finished with flaky sea salt.',
    350,
    'fries',
    'Sides',
  ],
  [
    'House Board',
    'Our single cheeseburger with lettuce, house sauce and a generous pile of fries.',
    1095,
    'board',
    'Combos',
  ],
  [
    'Berry Shake',
    'Vanilla ice cream blended with strawberries, topped with whipped cream, a cherry and a wafer roll.',
    525,
    'shake',
    'Drinks',
  ],
  [
    'House Cola',
    'A tall pour of spiced cola over ice, with a foamy finish.',
    275,
    'cola',
    'Drinks',
  ],
  [
    'Berry Cake',
    'Chocolate sponge with strawberries and cream. One slice, served chilled.',
    595,
    'cake',
    'Dessert',
  ],
]
const places = [
  ['Flatiron', 'Broadway & W 23rd St, New York, NY 10010'],
  ['Greenwich Village', 'Washington Square N & 5th Ave, New York, NY 10003'],
]
const money = (n) => '$' + (n / 100).toFixed(2)
let qty = products.map(() => 0),
  locationId = 0,
  timer
try {
  const stored = JSON.parse(localStorage.burgerTheoryV2)
  if (
    (stored.length === qty.length || stored.length === qty.length - 1) &&
    stored.every((v) => Number.isInteger(v) && v >= 0 && v <= 99)
  )
    qty = qty.map((_, i) => stored[i] ?? 0)
} catch {}

$('.filters').innerHTML = [
  'All',
  'Burgers',
  'Sides',
  'Combos',
  'Drinks',
  'Dessert',
]
  .map(
    (name, i) =>
      '<button aria-pressed="' + (i === 0) + '">' + name + '</button>',
  )
  .join('')
$('#food').innerHTML = products
  .map(
    ([name, info, price, art, type], i) =>
      `<article data-type="${type}"><img src="art/${art}.webp" alt="" loading="lazy"><div class="row"><h3>${name}</h3><b>${money(price)}</b></div><p>${info}</p><button data-add="${i}" aria-label="Add ${name} to bag">Add to bag ＋</button></article>`,
  )
  .join('')
$('.filters').onclick = (e) => {
  if (e.target.tagName !== 'BUTTON') return
  const name = e.target.textContent
  for (const el of $('.filters').children)
    el.setAttribute('aria-pressed', el === e.target)
  for (const el of $('#food').children)
    el.hidden = name !== 'All' && el.dataset.type !== name
}
function locate(i) {
  locationId = i
  $('#places').innerHTML = places
    .map(
      ([name, address], j) =>
        `<button aria-pressed="${j === i}" data-place="${j}">${name}<span>${address}</span></button>`,
    )
    .join('')
  const query = encodeURIComponent(places[i][1])
  $('#map').classList.toggle('village', i === 1)
  $('.plan').setAttribute(
    'aria-label',
    'Illustrated map of ' + places[i][1] + ', not to scale',
  )
  $('#directions').href =
    'https://www.google.com/maps/search/?api=1&query=' + query
}
locate(0)
$('#places').onclick = (e) => {
  const b = e.target.closest('button')
  if (b) {
    locate(+b.dataset.place)
    $('#places').children[locationId].focus({ preventScroll: true })
  }
}
const dialog = $('dialog')
function update() {
  $('#count').textContent = qty.reduce((sum, q) => sum + q, 0)
  try {
    localStorage.burgerTheoryV2 = JSON.stringify(qty)
  } catch {}
}
update()
function bag() {
  const total = qty.reduce((sum, q, i) => sum + q * products[i][2], 0)
  $('#status').textContent = ''
  $('#contents').innerHTML = total
    ? products
        .map(([name, , price, art], i) =>
          qty[i]
            ? `<div class="line"><img alt="" src="art/${art}.webp"><div><b>${name}</b><div class="quantity"><button data-minus="${i}" aria-label="Remove one ${name}">−</button>${qty[i]}<button data-add="${i}" aria-label="Add one ${name}">+</button></div></div>${money(price * qty[i])}</div>`
            : '',
        )
        .join('') +
      `<div class="row">Subtotal <span>${money(total)}</span></div><label>Pickup at<select>${places.map(([name], i) => '<option ' + (i === locationId ? 'selected' : '') + '>' + name + '</option>').join('')}</select></label><p>Demo only. No payment or order will be sent.</p><button class="dark" id="preview">Simulate pickup</button>`
    : '<p>Your bag is empty.</p><a class="dark" id="browse" href="#menu">See the menu</a>'
  if (total) $('select').onchange = (e) => locate(e.target.selectedIndex)
}
$('#open').onclick = () => {
  bag()
  dialog.showModal()
}
$('#close').onclick = () => dialog.close()
document.addEventListener('click', (e) => {
  const b = e.target.closest('button,a')
  if (!b) return
  if (b.id === 'browse') dialog.close()
  if (b.id === 'preview') {
    $('#contents').innerHTML =
      '<p>Demo complete. Your pickup would be at ' +
      places[locationId].join(', ') +
      '. Nothing has been sent or charged.</p><a href="#locations" id="browse" class="dark">View pickup location</a>'
    qty.fill(0)
    update()
    $('#browse').focus()
    return
  }
  const add = b.hasAttribute('data-add'),
    i = Number(b.dataset.add ?? b.dataset.minus)
  if (!Number.isInteger(i)) return
  qty[i] = Math.max(0, Math.min(99, qty[i] + (add ? 1 : -1)))
  update()
  if ($('#menu').open) {
    $('#menu').close()
    bag()
    dialog.showModal()
  } else if (dialog.open) {
    bag()
    ;(
      dialog.querySelector(
        '[data-' + (add ? 'add' : 'minus') + '="' + i + '"]',
      ) || $('#close')
    ).focus({ preventScroll: true })
    $('#status').textContent = products[i][0] + ' × ' + qty[i]
  } else {
    clearTimeout(timer)
    $('#toast').textContent = products[i][0] + ' in bag × ' + qty[i]
    timer = setTimeout(() => ($('#toast').textContent = ''), 1800)
  }
})

const heroView = $('.hero'),
  rail = $('#rail'),
  reduced = matchMedia('(prefers-reduced-motion:reduce)')
const slides = [
  ['Double Theory', 'The house special'],
  ['In layers', 'Our theory'],
  ['Golden Bird', 'Hot honey chicken'],
  ['Bacon Club', 'Smoke & fire'],
  ['Sea Fries', 'Salt & sunshine'],
  ['House Board', 'The combo'],
  ['Berry Shake', 'Berry season'],
  ['House Cola', 'Ice cold'],
  ['Berry Cake', 'By the slice'],
  ['Find us', 'Two NYC counters'],
]
const itemAt = (i) => Math.min(7, Math.max(0, i - 1))
rail.innerHTML = products
  .map(
    ([name, , , art], i) =>
      `<button data-scene="${i ? i + 1 : 0}"><img src="art/${art}.webp" alt="">${name.split(' ').at(-1) === 'Theory' ? 'Double' : name}</button>`,
  )
  .join('')
$('#list').onclick = () => $('#menu').showModal()
$('#dismiss').onclick = () => $('#menu').close()
for (const [i, article] of Array.from($('#food').children).entries()) {
  const show = document.createElement('button')
  show.className = 'view'
  show.textContent = 'View in 3D'
  show.dataset.scene = i ? i + 1 : 0
  article.append(show)
}
// Hand-drawn marginalia for each stop on the menu.
const ink = $('.ink')
const rays = ink.innerHTML
const fizz =
  '<circle cx="83" cy="175" r="25"/><circle cx="119" cy="98" r="13"/><circle cx="57" cy="112" r="7"/><circle cx="602" cy="400" r="32"/><circle cx="626" cy="332" r="10"/><circle cx="547" cy="444" r="7"/>'
const heat =
  '<path d="M70 166C24 125 76 116 60 77M101 145C79 117 124 98 100 52M139 130C121 111 154 103 141 75M577 461q36-21 62-2m-46 25 22 12M607 423l44-9"/>'
const heart =
  '<path d="M104 162Q33 127 52 95Q68 76 94 109Q106 58 132 81Q154 100 104 162ZM575 449Q532 393 561 377Q580 365 588 398Q623 373 630 399Q641 429 575 449Z"/><path d="M146 58l15-26m3 48 24-11M644 448l25 11m-46 0 14 28"/>'
const flash =
  '<path d="M63 83 113 119 100 125 132 177 65 131 84 125ZM572 419l64-49-21 39 17 1-60 56 22-46Z" fill="currentColor"/><path d="M45 163l41 16M141 62l13 43m495 345-24 18"/>'
const sketches = [rays, '', heat, flash, heat, rays, heart, fizz, heart, rays]
let current = -1,
  span,
  queued = false,
  previous = -1
const story = (window.tour = { position: 0, render: null, go })
// Let the footer retrace the tour, while distant menu selections stay direct.
let returnFrame = 0
function stopReturn() {
  cancelAnimationFrame(returnFrame)
  returnFrame = 0
}
function backToTop() {
  stopReturn()
  const from = scrollY
  const start = performance.now()
  const duration = Math.min(2800, 480 + (230 * from) / Math.max(1, span))
  function step(now) {
    const t =
      reduced.matches || !from
        ? 1
        : Math.min(1, Math.max(0, (now - start) / duration))
    const progress = t * t * (3 - 2 * t)
    scrollTo({ top: from * (1 - progress), behavior: 'instant' })
    if (t < 1) returnFrame = requestAnimationFrame(step)
    else {
      returnFrame = 0
      $('header .brand').focus({ preventScroll: true })
    }
  }
  step(start)
}
for (const type of [
  'wheel',
  'touchstart',
  'pointerdown',
  'keydown',
  'popstate',
])
  addEventListener(type, stopReturn, { passive: true })
function go(i) {
  stopReturn()
  if ($('#menu').open) $('#menu').close()
  if (i === 10) {
    $('#locations').scrollIntoView({
      behavior: reduced.matches ? 'instant' : 'smooth',
    })
    return
  }
  const top = span * Math.max(0, i)
  scrollTo({
    top,
    behavior:
      reduced.matches || Math.abs(i - story.position) > 1.55
        ? 'instant'
        : 'smooth',
  })
}
function setSlide(i) {
  current = i
  ink.innerHTML = sketches[i]
  const index = itemAt(i),
    [name, tag] = slides[i],
    product = products[index]
  heroView.dataset.shot = i
  heroView.style.setProperty(
    '--stock',
    [
      '#bbddec',
      '#ffdf8c',
      '#ffc297',
      '#ffd1c2',
      '#ffe08e',
      '#b7dfc1',
      '#ffc2cd',
      '#b5d8ed',
      '#f5bfd6',
      '#ffd58f',
    ][i],
  )

  $('canvas').setAttribute(
    'aria-label',
    name +
      '. Drag or use left and right arrows to rotate. Press Enter to explore.',
  )

  $('#tag').textContent = tag
  $('#no').textContent =
    i === 9 ? 'NYC' : String(index + 1).padStart(2, '0') + ' / 08'
  $('h1').innerHTML = name
    .split(' ')
    .map((word) => '<span>' + word + '</span>')
    .join(' <br>')
  $('#recipe').textContent =
    i === 1
      ? 'A crisp edge needs a soft bun. Rich cheese needs a bright tomato. Good things come in layers.'
      : i === 9
        ? 'A long day needs a friend across the table stealing your fries. Meet us in Flatiron or Greenwich Village.'
        : product[1]
  $('#price').textContent = money(product[2])
  $('#price').hidden = i === 1 || i === 9
  const add = $('.actions .dark')
  add.dataset.add = index
  add.hidden = i === 9
  $('#explode').hidden = i > 1 && i !== 9
  $('#explode').innerHTML =
    i === 9
      ? 'Locations ↓'
      : '<svg><use href="#stack"/></svg>' + (i ? 'Rebuild' : 'Pull apart')
  $('#poster').src =
    i === 9
      ? $('.brand img').src
      : rail.children[index].querySelector('img').src
  $('#poster').alt = i === 9 ? 'Burger Theory' : product[0]
  const active = rail.children[index]
  for (const el of rail.children)
    el.setAttribute('aria-current', i !== 9 && el === active)
  rail.scrollLeft =
    active.offsetLeft + (active.offsetWidth - rail.clientWidth) / 2
  $('#prev').disabled = !i
  $('.scroll').textContent =
    i === 9 ? 'Locations ↓' : i ? 'Keep scrolling ↓' : 'Scroll to explore ↓'
}
function refresh() {
  queued = false
  const raw = Math.min(9, Math.max(0, scrollY / span))
  const fraction = raw - Math.floor(raw)
  const phase = Math.max(0, Math.min(1, (fraction - 0.115) / 0.77))
  const p = (story.position = reduced.matches
    ? Math.round(raw)
    : Math.floor(raw) + phase)
  if (previous === p) return
  previous = p
  const i = Math.round(p)
  if (i !== current) setSlide(i)
  const t = Math.abs(i - p)
  $('.description').style.transform =
    'translateY(' +
    (reduced.matches ? 0 : Math.sin(p * Math.PI * 2) * -6) +
    'px)'
  $('#price').style.opacity = reduced.matches ? 1 : Math.min(1, (0.5 - t) * 5)
  $('.sun').style.transform = reduced.matches
    ? 'none'
    : 'rotate(' + Math.sin(p * Math.PI) * 12 + 'deg)'
  $('.stripe').style.backgroundPositionX = (reduced.matches ? 0 : p * 54) + 'px'
  $('.meter').style.transform = 'scaleX(' + (1 + p) / 10 + ')'
  story.render?.(reduced.matches ? i : p)
}
function measure() {
  previous = -1
  span = ($('.track').offsetHeight - heroView.offsetHeight) / 9
  refresh()
}
function request() {
  if (!queued) {
    queued = true
    requestAnimationFrame(refresh)
  }
}
addEventListener('scroll', request, { passive: true })
addEventListener('resize', measure)
reduced.addEventListener('change', () => {
  previous = -1
  refresh()
})
document.addEventListener('click', (e) => {
  const link = e.target.closest('[data-scene],a[href="#theory"],a[href="#top"]')
  if (!link) return
  e.preventDefault()
  if (link.hash === '#top') return backToTop()
  go(
    link.dataset.scene !== undefined
      ? Number(link.dataset.scene)
      : link.classList.contains('scroll')
        ? current + 1
        : 1,
  )
})
$('#prev').onclick = () => go(current - 1)
$('#next').onclick = () => go(current + 1)
$('#explode').onclick = () => go(current === 9 ? 10 : current ? 0 : 1)
measure()
if (location.hash === '#theory') go(1)

$('#board').innerHTML = products
  .map(
    ([name, info, price, art], i) =>
      `<div><button data-scene="${i ? i + 1 : 0}" aria-label="Explore ${name}"><img loading="lazy" src="art/${art}.webp" alt=""><span>${name}</span></button><b>${money(price)}</b><button data-add="${i}" aria-label="Add ${name}">+</button></div>`,
  )
  .join('')

$('#review').onclick = () => $('#open').click()
