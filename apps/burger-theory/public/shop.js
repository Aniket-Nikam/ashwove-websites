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
function heading() {
  const h = $('h1'),
    probe = document.createElement('span')
  probe.textContent = h.textContent
  h.replaceChildren(probe)
  h.style.setProperty('--stretch', (h.clientWidth * 0.92) / probe.offsetWidth)
}
document.fonts.ready.then(heading)
addEventListener('resize', heading)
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
  if (dialog.open) {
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
