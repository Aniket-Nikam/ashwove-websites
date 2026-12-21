const $ = (s) => document.querySelector(s)
const products = [
  [
    'Double Theory',
    'Double smash, American cheese, pickles, lettuce and house sauce on sesame brioche.',
    850,
    'double',
    'Burgers',
  ],
  [
    'Golden Bird',
    'Crispy fried chicken, cabbage slaw and hot honey mayo on brioche.',
    795,
    'bird',
    'Burgers',
  ],
  [
    'Green Room',
    'Black bean patty, avocado, lettuce, red onion and tomato on a sesame bun.',
    775,
    'bean',
    'Burgers',
  ],
  [
    'Crinkle Fries',
    'Golden crinkles tossed in sea salt. House sauce on the side.',
    350,
    'fries',
    'Sides',
  ],
  [
    'Onion Rings',
    'Thick-cut sweet onions in a crunchy peppered crumb.',
    425,
    'rings',
    'Sides',
  ],
  [
    'Berry Shake',
    'Strawberries, vanilla ice cream and whipped cream with a cherry on top.',
    525,
    'shake',
    'Drinks',
  ],
  ['House Cola', 'Ice-cold cola with a slice of lemon.', 275, 'cola', 'Drinks'],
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
  const stored = JSON.parse(localStorage.burgerTheory)
  if (
    stored.length === qty.length &&
    stored.every((v) => Number.isInteger(v) && v >= 0 && v <= 99)
  )
    qty = stored
} catch {}

$('.filters').innerHTML = ['All', 'Burgers', 'Sides', 'Drinks']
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
    localStorage.burgerTheory = JSON.stringify(qty)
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
  ['Double Theory', 'House classic', '#c43219', '#ffcf3b', '#fff5dd'],
  ['In layers', 'Our theory', '#a82a13', '#ffb33c', '#fff2d4'],
  ['Golden Bird', 'Hot honey chicken', '#a42816', '#ffed96', '#ffbc4f'],
  ['Green Room', 'Plant powered', '#175536', '#d0ec71', '#f4f4cc'],
  ['Crinkle Fries', 'Salt & sunshine', '#b22814', '#ffb92c', '#fff1cd'],
  ['Onion Rings', 'Full circle', '#542d79', '#fabb58', '#f1d8fe'],
  ['Berry Shake', 'Cherry on top', '#932039', '#fff4ce', '#ffbbcf'],
  ['House Cola', 'Ice cold', '#124563', '#79d8ec', '#e7f5ec'],
  ['Find us', 'Two NYC counters', '#b72917', '#ffc94d', '#fff4dc'],
]
const itemAt = (i) => Math.min(6, Math.max(0, i - 1))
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
const artwork = $('.sparks'),
  signature = artwork.innerHTML
const accents = [
  signature,
  '',
  '<path d="M83 141Q12 103 70 54Q61 84 88 85Q121 103 83 141M509 338Q538 326 529 307Q575 346 522 365Z" fill="#ce3013"/><path d="M51 149q-23-10-26-28m80-43q6-14 2-22M538 389l19-12"/>',
  '<g fill="#255d37"><path d="M104 138Q42 139 40 77Q108 78 104 138L60 96ZM525 331Q574 318 567 378Q513 379 525 331L551 359Z"/><path d="M88 162q-22 16-48-7 17-6 48 7"/></g>',
  '<path d="M53 184 8 144 46 151 32 104 87 166 51 160ZM500 358 542 355 533 389 578 381 531 411 521 368Z"/>',
  '<g stroke-width="5" fill="none"><ellipse cx="80" cy="95" rx="54" ry="23" transform="rotate(-36 80 95)"/><ellipse cx="537" cy="364" rx="40" ry="18" transform="rotate(27 537 364)"/></g>',
  '<path fill="#c82040" d="M102 113C75 58 21 112 103 156 181 81 116 69 102 113M494 315C461 285 435 322 494 350 553 309 507 288 494 315"/>',
  '<g fill="none" stroke-width="5"><circle cx="121" cy="155" r="27"/><circle cx="85" cy="103" r="12"/><circle cx="144" cy="65" r="7"/><circle cx="467" cy="356" r="23"/><circle cx="505" cy="293" r="13"/></g>',
  signature,
]
let current = -1,
  span,
  queued = false,
  previous = -1
const story = (window.tour = { position: 0, render: null, go })
function go(i) {
  if ($('#menu').open) $('#menu').close()
  if (i === 9) {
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
  const index = itemAt(i),
    [name, tag, ink, field, ground] = slides[i],
    product = products[index]
  heroView.dataset.shot = i
  artwork.innerHTML = accents[i]
  $('canvas').setAttribute(
    'aria-label',
    name +
      '. Drag or use left and right arrows to rotate. Press Enter to explore.',
  )
  for (const [key, value] of Object.entries({ accent: ink, field, ground }))
    heroView.style.setProperty('--' + key, value)
  $('#tag').textContent = tag
  $('#no').textContent =
    i === 8 ? 'NYC' : String(index + 1).padStart(2, '0') + ' / 07'
  $('h1').innerHTML = name
    .split(' ')
    .map((word) => '<span>' + word + '</span>')
    .join(' <br>')
  $('#recipe').textContent =
    i === 1
      ? 'A crisp edge needs a soft bun. Rich cheese needs a sharp pickle. Good things come in layers.'
      : i === 8
        ? 'A long day needs a friend across the table stealing your fries. Meet us in Flatiron or Greenwich Village.'
        : product[1]
  $('#price').textContent = money(product[2])
  $('#price').hidden = i === 1 || i === 8
  const add = $('.actions .dark')
  add.dataset.add = index
  add.hidden = i === 8
  $('#explode').hidden = i > 1 && i !== 8
  $('#explode').innerHTML =
    i === 8
      ? 'Locations ↓'
      : '<svg><use href="#stack"/></svg>' + (i ? 'Rebuild' : 'Pull apart')
  $('#poster').src =
    i === 8
      ? $('.brand img').src
      : rail.children[index].querySelector('img').src
  $('#poster').alt = i === 8 ? 'Burger Theory' : product[0]
  const active = rail.children[index]
  for (const el of rail.children)
    el.setAttribute('aria-current', i !== 8 && el === active)
  rail.scrollLeft =
    active.offsetLeft + (active.offsetWidth - rail.clientWidth) / 2
  $('#prev').disabled = !i
  $('.scroll').textContent =
    i === 8 ? 'Locations ↓' : i ? 'Keep scrolling ↓' : 'Scroll to explore ↓'
}
function refresh() {
  queued = false
  const raw = Math.min(8, Math.max(0, scrollY / span))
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
  $('.sun').style.transform =
    'rotate(' + (reduced.matches ? 0 : p * 32) + 'deg)'
  $('.meter').style.transform = 'scaleX(' + (1 + p) / 9 + ')'
  story.render?.(reduced.matches ? i : p)
}
function measure() {
  previous = -1
  span = ($('.track').offsetHeight - heroView.offsetHeight) / 8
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
  go(
    link.dataset.scene !== undefined
      ? Number(link.dataset.scene)
      : link.classList.contains('scroll')
        ? current + 1
        : link.hash === '#top'
          ? 0
          : 1,
  )
})
$('#prev').onclick = () => go(current - 1)
$('#next').onclick = () => go(current + 1)
$('#explode').onclick = () => go(current === 8 ? 9 : current ? 0 : 1)
measure()
if (location.hash === '#theory') go(1)
