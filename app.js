const $ = selector => document.querySelector(selector)
const toggle = $('.toggle')
toggle.hidden = false
const collapse = () => toggle.setAttribute('aria-expanded', 'false')
toggle.onclick = () => toggle.setAttribute('aria-expanded', String(toggle.getAttribute('aria-expanded') !== 'true'))
$('#navigation').addEventListener('click', collapse)
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
    collapse()
    toggle.focus()
  }
})
if ($('#viewer')) {
  const viewer = $('#viewer'), video = $('video'), large = $('#viewer img')
  const frame = $('#frame'), stills = [...document.querySelectorAll('.stills a')]
  let selected = 0
  function show(i) {
    selected = (i + stills.length) % stills.length
    const pick = stills[selected]
    const { title, number, description, alt } = pick.dataset
    for (const item of stills) item.removeAttribute('aria-current')
    pick.setAttribute('aria-current', 'true')
    frame.href = pick.href
    $('#frame img').src = pick.href
    $('#frame img').alt = alt
    $('.level').textContent = 'Level ' + number
    $('.legend h3').textContent = title
    $('.detail').textContent = description
    $('#count').firstChild.textContent = String(selected + 1).padStart(2, '0') + ' '
    if (viewer.open && !large.hidden) enlarge()
  }
  function enlarge() {
    large.src = frame.href
    large.alt = $('#frame img').alt
    $('.viewer-top span').textContent = $('.level').textContent + '  /  ' + $('.legend h3').textContent
  }
  $('.next').onclick = () => show(selected + 1)
  $('.prev').onclick = () => show(selected - 1)
  stills.forEach((a, i) => a.onclick = e => { e.preventDefault(); show(i) })
  document.addEventListener('keydown', e => {
    if (viewer.open ? large.hidden : !e.target.closest('#gameplay')) return
    if (e.key === 'ArrowLeft') show(selected - 1)
    if (e.key === 'ArrowRight') show(selected + 1)
  })
  let start
  frame.addEventListener('touchstart', e => { start = e.touches[0] }, {passive: true})
  frame.addEventListener('touchend', e => {
    const end = e.changedTouches[0]
    const dx = end.clientX - start.clientX
    if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(end.clientY - start.clientY)) show(selected + (dx < 0 ? 1 : -1))
  }, {passive:true})
  $('#watch').onclick = e => {
    if (!viewer.showModal) return
    e.preventDefault()
    large.hidden = true
    video.hidden = false
    $('.viewer-top span').textContent = 'Cancer Crusher  /  Gameplay'
    if (!video.src) video.src = e.currentTarget.href
    viewer.showModal()
    video.play().catch(() => {})
  }
  frame.onclick = e => {
    if (!viewer.showModal) return
    e.preventDefault()
    large.hidden = false
    video.hidden = true
    enlarge()
    viewer.showModal()
  }
  $('.close').onclick = () => viewer.close()
  viewer.onclick = e => { if (e.target === viewer) viewer.close() }
  viewer.onclose = () => {
    video.pause()
    if (video.readyState) video.currentTime = 0
  }
  const reveal = () => { if (location.hash === '#chapters') $('#chapters').open = true }
  $('.family a').addEventListener('click', () => { $('#chapters').open = true })
  window.addEventListener('hashchange', reveal)
  reveal()
}
