// Day 20 - Mini Project: Notes App
// uses classes, localStorage, DOM, events, modules pattern


// --- config ---
const COLORS = [
    { name: 'teal', value: '#00c9a7' },
    { name: 'blue', value: '#4f8ef7' },
    { name: 'purple', value: '#a78bfa' },
    { name: 'pink', value: '#f472b6' },
    { name: 'orange', value: '#fb923c' },
    { name: 'yellow', value: '#fbbf24' },
]

const TAG_COLORS = {
    work: { bg: 'rgba(79,142,247,0.1)', color: '#4f8ef7' },
    personal: { bg: 'rgba(244,114,182,0.1)', color: '#f472b6' },
    learning: { bg: 'rgba(0,201,167,0.1)', color: '#00c9a7' },
    ideas: { bg: 'rgba(251,146,60,0.1)', color: '#fb923c' },
}


// --- Note class ---
class Note {
    constructor(title, content, category, color) {
        this.id = Date.now()
        this.title = title || 'untitled'
        this.content = content
        this.category = category
        this.color = color
        this.pinned = false
        this.createdAt = new Date()
        this.updatedAt = new Date()
    }

    get formattedDate() {
        const now = new Date()
        const diff = now - new Date(this.updatedAt)
        const mins = Math.floor(diff / 60000)
        const hours = Math.floor(diff / 3600000)
        const days = Math.floor(diff / 86400000)

        if (mins < 1) return 'just now'
        if (mins < 60) return `${mins}m ago`
        if (hours < 24) return `${hours}h ago`
        return `${days}d ago`
    }
}


// --- NotesApp class ---
class NotesApp {
    constructor() {
        this.notes = this.load()
        this.currentFilter = 'all'
        this.searchQuery = ''
        this.editingId = null
        this.selectedColor = COLORS[0].value
    }

    load() {
        const saved = localStorage.getItem('notes-app')
        return saved ? JSON.parse(saved) : this.getDefaultNotes()
    }

    save() {
        localStorage.setItem('notes-app', JSON.stringify(this.notes))
    }

    getDefaultNotes() {
        return [
            {
                id: 1,
                title: 'welcome to notes app!',
                content: 'click + new note to create your first note. you can pin search filter and delete notes.',
                category: 'personal',
                color: '#00c9a7',
                pinned: true,
                createdAt: new Date(),
                updatedAt: new Date()
            },
            {
                id: 2,
                title: 'javascript learning goals',
                content: 'complete js-from-zero repo\nlearn React basics\nbuild more projects\npractice DSA daily',
                category: 'learning',
                color: '#4f8ef7',
                pinned: false,
                createdAt: new Date(),
                updatedAt: new Date()
            }
        ]
    }

    add(title, content, category, color) {
        const note = new Note(title, content, category, color)
        this.notes.unshift(note)
        this.save()
        return note
    }

    update(id, title, content, category, color) {
        const note = this.notes.find(n => n.id === id)
        if (note) {
            note.title = title || 'untitled'
            note.content = content
            note.category = category
            note.color = color
            note.updatedAt = new Date()
            this.save()
        }
    }

    delete(id) {
        this.notes = this.notes.filter(n => n.id !== id)
        this.save()
    }

    togglePin(id) {
        const note = this.notes.find(n => n.id === id)
        if (note) {
            note.pinned = !note.pinned
            this.save()
        }
    }

    get filtered() {
        let result = [...this.notes]

        // pinned first
        result.sort((a, b) => b.pinned - a.pinned)

        // filter by category
        if (this.currentFilter === 'pinned') {
            result = result.filter(n => n.pinned)
        } else if (this.currentFilter !== 'all') {
            result = result.filter(n => n.category === this.currentFilter)
        }

        // filter by search
        if (this.searchQuery) {
            const q = this.searchQuery.toLowerCase()
            result = result.filter(n =>
                n.title.toLowerCase().includes(q) ||
                n.content.toLowerCase().includes(q)
            )
        }

        return result
    }

    get stats() {
        return {
            total: this.notes.length,
            pinned: this.notes.filter(n => n.pinned).length
        }
    }
}


// --- app instance ---
const app = new NotesApp()
let selectedColor = COLORS[0].value


// --- render ---
function render() {
    const grid = document.getElementById('notesGrid')
    const notes = app.filtered
    const stats = app.stats

    document.getElementById('totalCount').textContent = stats.total
    document.getElementById('pinnedCount').textContent = stats.pinned

    if (notes.length === 0) {
        grid.innerHTML = `
            <div class="empty-state">
                <div class="empty-icon">📝</div>
                <p>${app.searchQuery ? 'no notes match your search' : 'no notes yet — create one!'}</p>
            </div>
        `
        return
    }

    grid.innerHTML = notes.map(note => {
        const tag = TAG_COLORS[note.category] || TAG_COLORS.personal
        const pinIcon = note.pinned ? '📌' : '📍'
        const date = new Note('', '', '', '')
        date.updatedAt = note.updatedAt

        return `
            <div class="note-card ${note.pinned ? 'pinned' : ''}" onclick="openEditModal(${note.id})">
                <div class="note-color-bar" style="background:${note.color}"></div>
                <div class="note-header">
                    <div class="note-title">${escapeHtml(note.title)}</div>
                    <div class="note-actions" onclick="event.stopPropagation()">
                        <button class="note-action-btn" onclick="togglePin(${note.id})" title="${note.pinned ? 'unpin' : 'pin'}">${pinIcon}</button>
                        <button class="note-action-btn delete" onclick="deleteNote(${note.id})" title="delete">✕</button>
                    </div>
                </div>
                <div class="note-body">${escapeHtml(note.content)}</div>
                <div class="note-footer">
                    <span class="note-tag" style="background:${tag.bg};color:${tag.color}">${note.category}</span>
                    <span class="note-date">${formatDate(note.updatedAt)}</span>
                </div>
            </div>
        `
    }).join('')
}

function formatDate(dateStr) {
    const now = new Date()
    const date = new Date(dateStr)
    const diff = now - date
    const mins = Math.floor(diff / 60000)
    const hours = Math.floor(diff / 3600000)
    const days = Math.floor(diff / 86400000)

    if (mins < 1) return 'just now'
    if (mins < 60) return `${mins}m ago`
    if (hours < 24) return `${hours}h ago`
    return `${days}d ago`
}

function escapeHtml(str) {
    return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
}


// --- color picker ---
function renderColorPicker() {
    const picker = document.getElementById('colorPicker')
    picker.innerHTML = COLORS.map(c => `
        <div
            class="color-option ${c.value === selectedColor ? 'selected' : ''}"
            style="background:${c.value}"
            onclick="selectColor('${c.value}')"
            title="${c.name}"
        ></div>
    `).join('')
}

function selectColor(color) {
    selectedColor = color
    renderColorPicker()
}


// --- modal ---
function openModal() {
    app.editingId = null
    selectedColor = COLORS[0].value
    document.getElementById('modalTitle').textContent = 'new note'
    document.getElementById('noteTitle').value = ''
    document.getElementById('noteContent').value = ''
    document.getElementById('noteCategory').value = 'personal'
    renderColorPicker()
    document.getElementById('modalOverlay').classList.add('open')
    document.getElementById('noteTitle').focus()
}
