# PRD: Online Collaborative Whiteboard (MVP)

## Introduction

Build an online collaborative whiteboard application similar to Excalidraw, enabling teams to sketch diagrams, flowcharts, and wireframes in real time. The MVP focuses on core drawing primitives, real-time multi-user collaboration via WebSocket, and basic canvas persistence.

## Goals

- Enable users to create and edit drawing elements (shapes, arrows, text) on an infinite canvas
- Support real-time collaborative editing where multiple users see each other's changes within ~2 seconds
- Persist whiteboards server-side so users can return to saved work
- Provide a clean, hand-drawn aesthetic similar to Excalidraw
- Deliver a functional MVP that can be demoed to stakeholders

## User Stories

### US-001: Enter whiteboard with username
**Description:** As a user, I want to enter a name before accessing the canvas so collaborators know who is who.

**Acceptance Criteria:**
- [ ] Landing page shows a text input for username and a "Join" button
- [ ] Username must be 1-20 characters, non-empty
- [ ] After entering name, user is redirected to the canvas view
- [ ] Username is stored in session storage (no backend auth)
- [ ] Each user gets a randomly assigned color used for their cursor and elements
- [ ] Verify in browser using dev-browser skill

### US-002: Create and manipulate drawing elements
**Description:** As a user, I want to draw rectangles, circles, arrows, lines, freehand sketches, and text on the canvas so I can create diagrams.

**Acceptance Criteria:**
- [ ] Toolbar on the left side shows buttons for: rectangle, ellipse, arrow, line, freehand, text, eraser, selection
- [ ] Clicking a tool activates it with a highlighted state
- [ ] Drawing a shape: click and drag on canvas creates the element; release finalizes it
- [ ] Selection tool: click an element to select it (shows resize handles)
- [ ] Selected elements can be moved by dragging
- [ ] Selected elements can be resized by dragging corner handles
- [ ] Text tool: click on canvas opens an inline text input; Enter to confirm
- [ ] Eraser: click an element to delete it
- [ ] Delete key removes selected element
- [ ] Canvas supports pan (middle mouse or space+drag) and zoom (scroll wheel)
- [ ] Verify in browser using dev-browser skill

### US-003: Customize element appearance
**Description:** As a user, I want to change the color, stroke width, and fill of elements so my diagrams are clear and readable.

**Acceptance Criteria:**
- [ ] Properties panel appears on the right when an element is selected
- [ ] Stroke color picker with at least 6 preset colors
- [ ] Fill color picker with option for "transparent"
- [ ] Stroke width selector: thin (1px), normal (2px), thick (4px)
- [ ] Changes apply immediately and are visible on the canvas
- [ ] Verify in browser using dev-browser skill

### US-004: See collaborators in real time
**Description:** As a user, I want to see other users' cursors and their drawing changes in real time so I can collaborate effectively.

**Acceptance Criteria:**
- [ ] Each connected user sees colored cursors of other users with their username label
- [ ] When another user creates/modifies/deletes an element, it appears on my canvas within 2 seconds
- [ ] A presence list in the top-right shows usernames and colors of all connected users
- [ ] If two users select the same element, the last writer wins (no complex CRDT for MVP)
- [ ] WebSocket connection drops show a "Reconnecting..." banner at the top

### US-005: Share whiteboard via link
**Description:** As a user, I want to share a link so others can join the same whiteboard.

**Acceptance Criteria:**
- [ ] A "Share" button in the top toolbar copies the current room URL to clipboard
- [ ] URL format: `https://<domain>/whiteboard/<room-id>`
- [ ] Opening the URL takes the user to the username entry page, then loads that room
- [ ] New room is auto-created on first visit with a random room ID (UUID v4)
- [ ] Toast notification "Link copied!" appears on copy

### US-006: Save and load whiteboard
**Description:** As a user, I want my whiteboard to persist so I can return to it later.

**Acceptance Criteria:**
- [ ] Whiteboard auto-saves to the server every 30 seconds while editing
- [ ] When revisiting a room URL, previously saved elements are loaded
- [ ] A "Save" button in the toolbar triggers an immediate manual save
- [ ] Save status indicator shows "Saved" / "Saving..." in the top bar
- [ ] Whiteboard data stored as JSON array of elements in a PostgreSQL/SQLite database

### US-007: Undo and redo
**Description:** As a user, I want to undo and redo my actions so I can recover from mistakes.

**Acceptance Criteria:**
- [ ] Ctrl+Z undoes the last action, Ctrl+Shift+Z redoes
- [ ] Toolbar buttons for undo/redo in the top bar
- [ ] Undo history limited to last 50 actions
- [ ] Undo only affects local user's own actions, not collaborators' changes

## Functional Requirements

- FR-1: The system must support drawing elements: rectangle, ellipse, arrow, line, freehand path, and text
- FR-2: The system must provide pan (space+drag or middle mouse) and zoom (scroll wheel, 50%-400%) on an infinite canvas
- FR-3: The system must allow element selection, move, resize, and delete operations
- FR-4: The system must provide a properties panel for stroke color, fill color, and stroke width
- FR-5: The system must use WebSocket for real-time collaboration between users in the same room
- FR-6: The system must assign each user a unique color and display cursors with username labels
- FR-7: The system must generate a unique room ID for each whiteboard session
- FR-8: The system must auto-save canvas state every 30 seconds and on explicit save
- FR-9: The system must load previously saved canvas state when a user enters a room
- FR-10: The system must support undo/redo with Ctrl+Z / Ctrl+Shift+Z (max 50 steps)
- FR-11: The system must handle WebSocket disconnection gracefully with a reconnecting indicator
- FR-12: The system must render elements with a slight hand-drawn style (rough.js or similar)

## Non-Goals

- No user registration, login, or password authentication
- No role-based permissions (viewer/editor) — all users are editors
- No layer management (z-index ordering beyond last-created-on-top)
- No export to PNG/PDF (will come in v2)
- No comment system or annotations
- No version history or time-travel
- No mobile touch support (desktop only for MVP)
- No drawing templates or libraries
- No sticky notes, images, or embedded media
- No chat or voice communication between collaborators

## Technical Considerations

- **Frontend:** React + Canvas (or SVG) rendering. Use `roughjs` for hand-drawn aesthetic.
- **State management:** Local canvas state managed via a simple state store (e.g., Zustand)
- **Real-time:** WebSocket server (e.g., `ws` or `@socket.io` library) broadcasting element changes
- **Backend:** Lightweight server (Node.js/Express or similar) for WebSocket relay + REST API for save/load
- **Database:** SQLite (dev) / PostgreSQL (prod) storing canvas JSON per room ID
- **Conflict resolution:** Last-writer-wins for MVP; no CRDT or OT required
- **Performance:** Canvas should handle 500+ elements without noticeable lag

## Design Considerations

- Clean, minimal UI — toolbar on left, properties on right, canvas fills the center
- Hand-drawn visual style (slightly wobbly lines) matching Excalidraw's aesthetic
- Light theme only for MVP (no dark mode)
- Canvas grid background (dots or squares) for alignment reference
- Cursor cursor on canvas when in selection mode

## Success Metrics

- Two users can collaborate on the same canvas with <2 second sync latency
- A user can create a simple flowchart (5+ elements) in under 2 minutes
- Whiteboard state survives page refresh with 100% fidelity
- Canvas renders 200 elements at 30+ FPS

## Open Questions

- Should we support keyboard shortcuts for tools (e.g., `r` for rectangle, `t` for text)?
- Should arrow endpoints snap to element centers?
- Should we add a minimap for large canvases?
- Should the hand-drawn style be toggleable (with option for "clean" mode)?
