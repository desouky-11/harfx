/*
  ==================================================
  HarfX JavaScript Engine Documentation
  ==================================================
  هذا الملف مسؤول عن:
  1) تحويل النص بين تخطيط EN و AR حسب مواضع المفاتيح.
  2) الكشف التلقائي لاتجاه التحويل.
  3) إدارة واجهة المستخدم (نسخ، حفظ، ثيم، Tooltips).
  4) إدارة تاريخ الإخراج (Undo / Redo).
*/

/*
  --------------------------------------------------
  1) Keyboard Maps
  --------------------------------------------------
  خرائط التحويل الأساسية بين الحروف.
*/

/**
 * خريطة التحويل من EN -> AR حسب موضع المفتاح.
 * Input: حرف/رمز إنجليزي.
 * Output: الحرف/الرمز العربي المقابل في نفس الموضع.
 */
const enToAr = {
  '`': '\u0630',
  q: '\u0636',
  w: '\u0635',
  e: '\u062b',
  r: '\u0642',
  t: '\u0641',
  y: '\u063a',
  u: '\u0639',
  i: '\u0647',
  o: '\u062e',
  p: '\u062d',
  '[': '\u062c',
  ']': '\u062f',
  a: '\u0634',
  s: '\u0633',
  d: '\u064a',
  f: '\u0628',
  g: '\u0644',
  h: '\u0627',
  j: '\u062a',
  k: '\u0646',
  l: '\u0645',
  ';': '\u0643',
  "'": '\u0637',
  z: '\u0626',
  x: '\u0621',
  c: '\u0624',
  v: '\u0631',
  b: '\u0644\u0627',
  n: '\u0649',
  m: '\u0629',
  ',': '\u0648',
  '.': '\u0632',
  '/': '\u0638',
  '?': '\u061f',
  P: '\u061b',
  K: '\u060c',
  N: '\u0622',
  H: '\u0623',
  Y: '\u0625'
}

/**
 * خريطة التحويل من AR -> EN حسب موضع المفتاح.
 * Input: حرف/رمز عربي.
 * Output: الحرف/الرمز الإنجليزي المقابل.
 */
const arToEn = {
  '\u0630': '`',
  '\u0636': 'q',
  '\u0635': 'w',
  '\u062b': 'e',
  '\u0642': 'r',
  '\u0641': 't',
  '\u063a': 'y',
  '\u0639': 'u',
  '\u0647': 'i',
  '\u062e': 'o',
  '\u062d': 'p',
  '\u062c': '[',
  '\u062f': ']',
  '\u0634': 'a',
  '\u0633': 's',
  '\u064a': 'd',
  '\u0628': 'f',
  '\u0644': 'g',
  '\u0627': 'h',
  '\u062a': 'j',
  '\u0646': 'k',
  '\u0645': 'l',
  '\u0643': ';',
  '\u0637': "'",
  '\u0626': 'z',
  '\u0621': 'x',
  '\u0624': 'c',
  '\u0631': 'v',
  '\u0649': 'n',
  '\u0629': 'm',
  '\u0648': ',',
  '\u0632': '.',
  '\u0638': '/',
  '\u061f': '?',
  '\u061b': 'P',
  '\u060c': 'K',
  '\u0622': 'N',
  '\u0623': 'H',
  '\u0625': 'Y'
}

/*
  --------------------------------------------------
  2) UI Text Constants
  --------------------------------------------------
*/

/**
 * نصوص واجهة المستخدم المستخدمة داخل JS.
 */
const ARABIC_UI = {
  manual: '\u064a\u062f\u0648\u064a',
  realtime: '\u062a\u0644\u0642\u0627\u0626\u064a \u0641\u0648\u0631\u064a',
  modePrefix: '\u0627\u0644\u0648\u0636\u0639: ',
  copied: '\u062a\u0645 \u0627\u0644\u0646\u0633\u062e',
  delete: '\u062d\u0630\u0641'
}

/*
  --------------------------------------------------
  3) State Management
  --------------------------------------------------
*/

/**
 * history
 * الوظيفة: حفظ سجل حالات الإخراج للتراجع/الإعادة.
 * البنية:
 * - undo: string[]
 * - redo: string[]
 */
let history = { undo: [], redo: [] }

/**
 * isRealtime
 * الوظيفة: يحدد هل التحويل الفوري مفعّل أم لا.
 */
let isRealtime = false

/**
 * tooltipInstances
 * الوظيفة: تخزين نسخ الـ Tooltip النشطة لإعادة تهيئتها بأمان.
 */
let tooltipInstances = []

/*
  --------------------------------------------------
  4) DOM Helpers
  --------------------------------------------------
*/

/**
 * inputEl
 * الوظيفة: إرجاع عنصر حقل الإدخال.
 * المدخلات: لا يوجد.
 * المخرجات: HTMLTextAreaElement.
 */
const inputEl = () => document.getElementById('input')

/**
 * outputEl
 * الوظيفة: إرجاع عنصر حقل الإخراج.
 * المدخلات: لا يوجد.
 * المخرجات: HTMLTextAreaElement.
 */
const outputEl = () => document.getElementById('output')

/*
  --------------------------------------------------
  5) Conversion Core
  --------------------------------------------------
*/

/**
 * convertWithMap
 * الوظيفة: تحويل نص كامل حرفًا بحرف باستخدام خريطة معينة.
 * المدخلات:
 * - text: string النص الأصلي.
 * - map: Record<string, string> خريطة التحويل.
 * المخرجات:
 * - string النص بعد التحويل.
 */
function convertWithMap(text, map) {
  return text
    .split('')
    .map((ch) => map[ch] || ch)
    .join('')
}

/**
 * setOutput
 * الوظيفة: تحديث الإخراج مع تسجيل الحالة السابقة داخل undo.
 * المدخلات:
 * - newValue: string القيمة الجديدة للإخراج.
 * المخرجات: لا يوجد.
 */
function setOutput(newValue) {
  const output = outputEl()
  if (output.value !== newValue) {
    history.undo.push(output.value)
    history.redo = []
    updateHistoryButtons()
  }
  output.value = newValue
}

/**
 * toArabic
 * الوظيفة: تحويل الإدخال من EN إلى AR.
 * المدخلات: لا يوجد (يقرأ من input textarea).
 * المخرجات: لا يوجد (يكتب في output textarea).
 */
function toArabic() {
  setOutput(convertWithMap(inputEl().value, enToAr))
  setModeBadge('EN -> AR')
}

/**
 * toEnglish
 * الوظيفة: تحويل الإدخال من AR إلى EN.
 * المدخلات: لا يوجد (يقرأ من input textarea).
 * المخرجات: لا يوجد (يكتب في output textarea).
 */
function toEnglish() {
  setOutput(convertWithMap(inputEl().value, arToEn))
  setModeBadge('AR -> EN')
}

/**
 * autoDetect
 * الوظيفة: تحديد اتجاه التحويل تلقائيًا حسب كثافة الحروف.
 * المدخلات: لا يوجد.
 * المخرجات: لا يوجد.
 * السلوك:
 * - إذا EN >= AR: يحول إلى عربي.
 * - إذا AR > EN: يحول إلى إنجليزي.
 * - إذا لا توجد حروف عربية/إنجليزية: ينسخ النص كما هو.
 */
function autoDetect() {
  const text = inputEl().value
  const arCount = (text.match(/[\u0600-\u06FF]/g) || []).length
  const enCount = (text.match(/[a-zA-Z]/g) || []).length

  if (enCount === 0 && arCount === 0) {
    setOutput(text)
    setModeBadge(ARABIC_UI.manual)
    return
  }

  if (enCount >= arCount) {
    toArabic()
  } else {
    toEnglish()
  }
}

/*
  --------------------------------------------------
  6) History (Undo / Redo)
  --------------------------------------------------
*/

/**
 * updateHistoryButtons
 * الوظيفة: تمكين/تعطيل أزرار Undo و Redo حسب حالة السجل.
 * المدخلات: لا يوجد.
 * المخرجات: لا يوجد.
 */
function updateHistoryButtons() {
  document.getElementById('undoBtn').disabled = history.undo.length === 0
  document.getElementById('redoBtn').disabled = history.redo.length === 0
}

/**
 * undo
 * الوظيفة: التراجع إلى آخر حالة إخراج.
 * المدخلات: لا يوجد.
 * المخرجات: لا يوجد.
 */
function undo() {
  if (history.undo.length === 0) return
  const output = outputEl()
  history.redo.push(output.value)
  output.value = history.undo.pop()
  updateHistoryButtons()
}

/**
 * redo
 * الوظيفة: إعادة آخر عملية تراجع.
 * المدخلات: لا يوجد.
 * المخرجات: لا يوجد.
 */
function redo() {
  if (history.redo.length === 0) return
  const output = outputEl()
  history.undo.push(output.value)
  output.value = history.redo.pop()
  updateHistoryButtons()
}

/*
  --------------------------------------------------
  7) Realtime Mode
  --------------------------------------------------
*/

/**
 * toggleRealtime
 * الوظيفة: تفعيل/تعطيل التحويل الفوري من الـ checkbox.
 * المدخلات: لا يوجد.
 * المخرجات: لا يوجد.
 */
function toggleRealtime() {
  isRealtime = document.getElementById('realtimeToggle').checked
  setModeBadge(isRealtime ? ARABIC_UI.realtime : ARABIC_UI.manual)
}

/**
 * onInputChange
 * الوظيفة: يستجيب لتغير الإدخال، ويطبق autoDetect في الوضع الفوري.
 * المدخلات: لا يوجد.
 * المخرجات: لا يوجد.
 */
function onInputChange() {
  if (isRealtime) autoDetect()
}

/*
  --------------------------------------------------
  8) Save / Load
  --------------------------------------------------
*/

/**
 * saveText
 * الوظيفة: حفظ النص الناتج في localStorage.
 * المدخلات: لا يوجد.
 * المخرجات: لا يوجد.
 */
function saveText() {
  const text = outputEl().value.trim()
  if (!text) return

  const data = JSON.parse(localStorage.getItem('harfx') || '[]')
  data.push(text)
  localStorage.setItem('harfx', JSON.stringify(data))
  renderSaved()
}

/**
 * clearContent
 * الوظيفة: مسح النص الأصلي والناتج وإعادة الوضع اليدوي.
 * المدخلات: لا يوجد.
 * المخرجات: لا يوجد.
 */
function clearContent() {
  const input = inputEl()
  const output = outputEl()

  if (input.value || output.value) {
    history.undo.push(output.value)
    history.redo = []
    updateHistoryButtons()
  }

  input.value = ''
  output.value = ''
  setModeBadge(ARABIC_UI.manual)
}

/**
 * renderSaved
 * الوظيفة: عرض النصوص المحفوظة داخل القائمة.
 * المدخلات: لا يوجد.
 * المخرجات: لا يوجد.
 * ملاحظة: يستخدم textContent لتقليل مخاطر XSS.
 */
function renderSaved() {
  const list = document.getElementById('savedList')
  list.innerHTML = ''

  const data = JSON.parse(localStorage.getItem('harfx') || '[]')

  data.forEach((text, i) => {
    const li = document.createElement('li')
    li.className = 'list-group-item d-flex justify-content-between align-items-start gap-2'

    const span = document.createElement('span')
    span.className = 'text-break'
    span.textContent = text

    const delBtn = document.createElement('button')
    delBtn.className = 'btn btn-sm btn-danger'
    delBtn.type = 'button'
    delBtn.textContent = ARABIC_UI.delete
    delBtn.setAttribute('data-bs-toggle', 'tooltip')
    delBtn.setAttribute('data-bs-placement', 'top')
    delBtn.setAttribute('title', '\u062d\u0630\u0641 \u0647\u0630\u0627 \u0627\u0644\u0646\u0635')
    delBtn.addEventListener('click', () => deleteSaved(i))

    li.appendChild(span)
    li.appendChild(delBtn)
    list.appendChild(li)
  })

  enableTooltips()
}

/**
 * deleteSaved
 * الوظيفة: حذف عنصر محفوظ واحد حسب الفهرس.
 * المدخلات:
 * - index: number فهرس العنصر المطلوب حذفه.
 * المخرجات: لا يوجد.
 */
function deleteSaved(index) {
  const data = JSON.parse(localStorage.getItem('harfx') || '[]')
  data.splice(index, 1)
  localStorage.setItem('harfx', JSON.stringify(data))
  renderSaved()
}

/*
  --------------------------------------------------
  9) Clipboard & Feedback
  --------------------------------------------------
*/

/**
 * copyText
 * الوظيفة: نسخ الناتج إلى الحافظة وإظهار Toast.
 * المدخلات: لا يوجد.
 * المخرجات: Promise<void> بسبب استخدام await.
 */
async function copyText() {
  const text = outputEl().value
  if (!text) return

  await navigator.clipboard.writeText(text)

  const btn = document.getElementById('copyBtn')
  const oldText = btn.textContent
  btn.textContent = ARABIC_UI.copied
  setTimeout(() => {
    btn.textContent = oldText
  }, 1500)

  const toast = new bootstrap.Toast(document.getElementById('toast'))
  toast.show()
}

/*
  --------------------------------------------------
  10) Theme Management
  --------------------------------------------------
*/

/**
 * applyTheme
 * الوظيفة: تطبيق الثيم المطلوب على الصفحة وتحديث أيقونة الزر.
 * المدخلات:
 * - theme: 'light' | 'dark'.
 * المخرجات: لا يوجد.
 */
function applyTheme(theme) {
  const isLight = theme === 'light'
  document.body.classList.toggle('light-mode', isLight)

  const themeIcon = document.getElementById('themeIcon')
  themeIcon.classList.toggle('bi-moon', !isLight)
  themeIcon.classList.toggle('bi-sun', isLight)
}

/**
 * toggleTheme
 * الوظيفة: تبديل الثيم الحالي وحفظه في localStorage.
 * المدخلات: لا يوجد.
 * المخرجات: لا يوجد.
 */
function toggleTheme() {
  const isLight = document.body.classList.contains('light-mode')
  const next = isLight ? 'dark' : 'light'
  localStorage.setItem('harfx-theme', next)
  applyTheme(next)
}

/**
 * setModeBadge
 * الوظيفة: تحديث نص شارة الوضع.
 * المدخلات:
 * - mode: string اسم الوضع الحالي.
 * المخرجات: لا يوجد.
 */
function setModeBadge(mode) {
  const badge = document.getElementById('modeBadge')
  badge.textContent = `${ARABIC_UI.modePrefix}${mode}`
}

/*
  --------------------------------------------------
  11) Tooltip Lifecycle
  --------------------------------------------------
*/

/**
 * enableTooltips
 * الوظيفة: تهيئة جميع عناصر tooltip الموجودة بالصفحة.
 * المدخلات: لا يوجد.
 * المخرجات: لا يوجد.
 * ملاحظة: يتخلص أولًا من النسخ السابقة لتفادي التكرار/التسريب.
 */
function enableTooltips() {
  tooltipInstances.forEach((instance) => instance.dispose())
  tooltipInstances = []

  const tooltipElements = document.querySelectorAll('[data-bs-toggle="tooltip"]')
  tooltipInstances = Array.from(tooltipElements).map(
    (el) => new bootstrap.Tooltip(el)
  )
}

/*
  --------------------------------------------------
  12) App Initialization
  --------------------------------------------------
*/

/**
 * init
 * الوظيفة: تهيئة التطبيق عند تحميل الصفحة.
 * المدخلات: لا يوجد.
 * المخرجات: لا يوجد.
 * الخطوات:
 * - قراءة النصوص المحفوظة.
 * - استرجاع الثيم.
 * - تفعيل الـ tooltips.
 * - ربط جميع أحداث الواجهة والاختصارات.
 */
function init() {
  renderSaved()
  updateHistoryButtons()

  const savedTheme = localStorage.getItem('harfx-theme') || 'dark'
  applyTheme(savedTheme)
  enableTooltips()

  document.getElementById('themeToggle').addEventListener('click', toggleTheme)
  document.getElementById('btnToArabic').addEventListener('click', toArabic)
  document.getElementById('btnToEnglish').addEventListener('click', toEnglish)
  document.getElementById('btnAuto').addEventListener('click', autoDetect)
  document.getElementById('realtimeToggle').addEventListener('change', toggleRealtime)
  document.getElementById('undoBtn').addEventListener('click', undo)
  document.getElementById('redoBtn').addEventListener('click', redo)
  document.getElementById('clearBtn').addEventListener('click', clearContent)
  document.getElementById('saveBtn').addEventListener('click', saveText)
  document.getElementById('copyBtn').addEventListener('click', copyText)

  inputEl().addEventListener('input', onInputChange)

  document.addEventListener('keydown', (e) => {
    if (e.ctrlKey && e.key.toLowerCase() === 'z') {
      e.preventDefault()
      undo()
    }

    if (e.ctrlKey && e.key.toLowerCase() === 'y') {
      e.preventDefault()
      redo()
    }

    if (e.ctrlKey && e.key === 'Enter') {
      e.preventDefault()
      autoDetect()
    }
  })

  setModeBadge(ARABIC_UI.manual)
}

/**
 * نقطة البداية للتطبيق بعد اكتمال تحميل DOM.
 */
document.addEventListener('DOMContentLoaded', init)
