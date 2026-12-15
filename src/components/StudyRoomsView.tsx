import React, { useEffect, useState } from 'react';
import {
  Clock,
  Pause,
  Play,
  Plus,
  RotateCcw,
  Save,
  Send,
  Users,
} from 'lucide-react';
import {
  COLLAB_ROOM_IMAGE,
  EXAM_FOCUSES,
  INDIAN_LANGUAGES,
  SUBJECTS,
} from '../data/directoryCatalog';
import {
  LocalStudyRoom,
  generateLocalId,
  getStudyRooms,
  saveStudyRooms,
} from '../lib/localStore';
import { AdSlot } from './AdSlot';
import { Breadcrumbs } from './Breadcrumbs';

interface StudyRoomsViewProps {
  studentName: string;
  onUpdateStudentName?: (name: string) => void;
  defaultLanguage?: string;
}

export const StudyRoomsView: React.FC<StudyRoomsViewProps> = ({
  studentName,
  onUpdateStudentName,
  defaultLanguage = 'Hindi',
}) => {
  const [rooms, setRooms] = useState<LocalStudyRoom[]>(() => getStudyRooms());
  const [activeRoomId, setActiveRoomId] = useState<string | null>(() => {
    const initial = getStudyRooms();
    return initial.length > 0 ? initial[0].id : null;
  });

  // Create room form
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [roomTitle, setRoomTitle] = useState('');
  const [roomSubject, setRoomSubject] = useState<string>('Indian History');
  const [roomLanguage, setRoomLanguage] = useState<string>(defaultLanguage);
  const [roomExam, setRoomExam] = useState<string>('UPSC / State PSC');
  const [roomDesc, setRoomDesc] = useState('');

  // Active room live state
  const activeRoom = rooms.find((r) => r.id === activeRoomId) ?? null;
  const [sharedOutlineDraft, setSharedOutlineDraft] = useState(
    activeRoom?.sharedOutline ?? '',
  );
  const [outlineSavedNotice, setOutlineSavedNotice] = useState<string | null>(null);
  const [msgText, setMsgText] = useState('');
  const [msgKind, setMsgKind] = useState<'note' | 'question' | 'resource'>('note');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [bannerImgFailed, setBannerImgFailed] = useState(false);

  // Pomodoro Study Timer
  const [secondsLeft, setSecondsLeft] = useState(25 * 60);
  const [timerRunning, setTimerRunning] = useState(false);

  useEffect(() => {
    if (!timerRunning) return;
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(id);
  }, [timerRunning]);

  const formatTimer = (sec: number) => {
    const mins = Math.floor(sec / 60);
    const rem = sec % 60;
    return `${String(mins).padStart(2, '0')}:${String(rem).padStart(2, '0')}`;
  };

  const handleSelectRoom = (room: LocalStudyRoom) => {
    setActiveRoomId(room.id);
    setSharedOutlineDraft(room.sharedOutline);
    setOutlineSavedNotice(null);
  };

  const handleCreateRoom = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    if (roomTitle.trim().length < 3 || !roomDesc.trim()) {
      setErrorMsg('Please enter a room title (min 3 chars) and brief study objective.');
      return;
    }

    const newRoom: LocalStudyRoom = {
      id: generateLocalId('room'),
      title: roomTitle.trim().slice(0, 140),
      subject: roomSubject.slice(0, 80),
      language: roomLanguage.slice(0, 50),
      examFocus: roomExam.slice(0, 80),
      description: roomDesc.trim().slice(0, 600),
      sharedOutline: `Shared Study Outline: ${roomTitle.trim()}\n\n1. Key Concepts to Cover\n- \n\n2. Important Dates / Formulas\n- `,
      ownerName: (studentName || 'Student Host').slice(0, 60),
      messages: [],
      updatedAtMs: Date.now(),
    };

    const nextRooms = [newRoom, ...rooms];
    setRooms(nextRooms);
    saveStudyRooms(nextRooms);
    setRoomTitle('');
    setRoomDesc('');
    setShowCreateForm(false);
    setActiveRoomId(newRoom.id);
    setSharedOutlineDraft(newRoom.sharedOutline);
  };

  const handleSaveOutline = () => {
    if (!activeRoom) return;
    const nextRooms = rooms.map((r) =>
      r.id === activeRoom.id
        ? {
            ...r,
            sharedOutline: sharedOutlineDraft.slice(0, 12000),
            updatedAtMs: Date.now(),
          }
        : r,
    );
    setRooms(nextRooms);
    saveStudyRooms(nextRooms);
    setOutlineSavedNotice('Revision outline saved locally.');
  };

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeRoom) return;
    const clean = msgText.trim();
    if (!clean) return;

    const newMsg = {
      id: generateLocalId('msg'),
      authorName: (studentName || 'Student').slice(0, 60),
      language: activeRoom.language.slice(0, 50),
      text: clean.slice(0, 2000),
      kind: msgKind,
      createdAtMs: Date.now(),
    };

    const nextRooms = rooms.map((r) =>
      r.id === activeRoom.id
        ? { ...r, messages: [...r.messages, newMsg], updatedAtMs: Date.now() }
        : r,
    );
    setRooms(nextRooms);
    saveStudyRooms(nextRooms);
    setMsgText('');
  };

  return (
    <div className="mx-auto max-w-7xl px-6 py-10">
      <Breadcrumbs
        items={[
          { label: 'Home', href: '/' },
          { label: 'Collaborative Study Rooms' },
        ]}
      />
      {/* Showcase Banner */}
      <section className="grid grid-cols-1 items-stretch gap-8 rounded-xl border border-[#DCE4F0] bg-gradient-to-br from-white via-[#F9FBFF] to-[#EEF4FF] p-8 lg:grid-cols-12">
        <div className="flex flex-col justify-between lg:col-span-7">
          <div>
            <p className="text-xs font-semibold text-[#1D4ED8]">
              Study Spaces · Shared Revision Outlines &amp; Focus Timer
            </p>
            <h1 className="mt-3 font-display text-3xl font-semibold text-[#111C35]">
              Organize Study Circles Across Subjects and Regional Languages
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-[#52607A]">
              Build subject-focused study rooms to maintain revision outlines, capture exam
              insights, track questions, and run synchronized Pomodoro focus sessions—with zero cloud login required.
            </p>
          </div>
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => setShowCreateForm((v) => !v)}
              className="inline-flex items-center gap-2 rounded-lg bg-[#1D4ED8] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#1E40AF] whitespace-nowrap shrink-0"
            >
              <Plus className="h-4 w-4" />
              {showCreateForm ? 'Close Room Builder' : 'Create Study Room'}
            </button>
          </div>
        </div>

        <div className="overflow-hidden rounded-xl border border-[#DCE4F0] bg-[#EEF3FA] lg:col-span-5">
          {!bannerImgFailed ? (
            <img
              src={COLLAB_ROOM_IMAGE}
              alt="Indian university students collaborating at a library study table"
              referrerPolicy="no-referrer"
              onError={() => setBannerImgFailed(true)}
              className="h-60 w-full object-cover lg:h-full"
            />
          ) : (
            <div className="flex h-full min-h-[200px] flex-col items-center justify-center p-6 text-center">
              <Users className="h-8 w-8 text-[#1D4ED8]" />
              <p className="mt-2 text-sm font-medium text-[#52607A]">
                Collaborative Reading Hall
              </p>
            </div>
          )}
        </div>
      </section>

      {errorMsg && (
        <div
          role="alert"
          className="mt-6 rounded-xl border border-red-200 bg-red-50 px-5 py-3 text-sm text-red-700"
        >
          {errorMsg}
        </div>
      )}

      {showCreateForm && (
        <form
          onSubmit={handleCreateRoom}
          className="mt-6 rounded-xl border border-[#DCE4F0] bg-white p-6"
        >
          <h2 className="text-base font-semibold text-[#111C35]">
            Open a New Study Room
          </h2>
          <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
            <input
              type="text"
              required
              value={roomTitle}
              onChange={(e) => setRoomTitle(e.target.value)}
              placeholder="Room title (e.g., UPSC World Geography Hindi)"
              className="rounded-lg border border-[#DCE4F0] bg-[#F4F7FB] px-3 py-2 text-sm text-[#111C35]"
            />
            <select
              value={roomSubject}
              onChange={(e) => setRoomSubject(e.target.value)}
              className="rounded-lg border border-[#DCE4F0] bg-white px-3 py-2 text-sm text-[#111C35]"
            >
              {SUBJECTS.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
            <select
              value={roomLanguage}
              onChange={(e) => setRoomLanguage(e.target.value)}
              className="rounded-lg border border-[#DCE4F0] bg-white px-3 py-2 text-sm text-[#111C35]"
            >
              {INDIAN_LANGUAGES.map((l) => (
                <option key={l.code} value={l.code}>
                  {l.label} ({l.nativeName})
                </option>
              ))}
            </select>
            <select
              value={roomExam}
              onChange={(e) => setRoomExam(e.target.value)}
              className="rounded-lg border border-[#DCE4F0] bg-white px-3 py-2 text-sm text-[#111C35]"
            >
              {EXAM_FOCUSES.map((ex) => (
                <option key={ex} value={ex}>
                  {ex}
                </option>
              ))}
            </select>
          </div>
          <textarea
            rows={2}
            required
            value={roomDesc}
            onChange={(e) => setRoomDesc(e.target.value)}
            placeholder="Describe what topics or PDF chapters your study room will cover..."
            className="mt-4 w-full rounded-lg border border-[#DCE4F0] bg-[#F4F7FB] p-3 text-sm text-[#111C35]"
          />
          <div className="mt-4 flex justify-end">
            <button
              type="submit"
              className="rounded-lg bg-[#1D4ED8] px-5 py-2 text-sm font-semibold text-white hover:bg-[#1E40AF]"
            >
              Launch Room
            </button>
          </div>
        </form>
      )}

      {/* Rooms List + Active Room Workspace */}
      <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
        <aside className="space-y-4 lg:col-span-4">
          {/* Pomodoro Focus Timer */}
          <div className="rounded-xl border border-[#DCE4F0] bg-white p-5">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#111C35]">
                <Clock className="h-4 w-4 text-[#1D4ED8]" />
                Study Focus Timer
              </span>
              <span className="font-mono text-xl font-semibold tabular-nums text-[#1D4ED8]">
                {formatTimer(secondsLeft)}
              </span>
            </div>
            <div className="mt-3 flex gap-2">
              <button
                type="button"
                onClick={() => setTimerRunning((r) => !r)}
                className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-[#1D4ED8] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#1E40AF]"
              >
                {timerRunning ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                {timerRunning ? 'Pause' : 'Start 25m'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setTimerRunning(false);
                  setSecondsLeft(25 * 60);
                }}
                className="inline-flex items-center justify-center rounded-lg border border-[#DCE4F0] bg-[#F4F7FB] px-3 py-1.5 text-xs font-medium text-[#111C35] hover:bg-[#E7EEF8]"
                aria-label="Reset timer"
              >
                <RotateCcw className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          {onUpdateStudentName && (
            <div className="rounded-xl border border-[#DCE4F0] bg-white p-5">
              <label className="block text-xs font-semibold text-[#111C35]">
                Your Display Name
              </label>
              <input
                type="text"
                value={studentName}
                onChange={(e) => onUpdateStudentName(e.target.value)}
                placeholder="e.g., Aarav Sharma"
                className="mt-2 w-full rounded-lg border border-[#DCE4F0] bg-[#F4F7FB] px-3 py-2 text-sm text-[#111C35] focus:border-[#1D4ED8] focus:bg-white focus:outline-none"
              />
            </div>
          )}

          <div className="rounded-xl border border-[#DCE4F0] bg-white p-5">
            <h2 className="text-sm font-semibold text-[#111C35]">
              Active Study Rooms
            </h2>
            {rooms.length === 0 ? (
              <p className="mt-4 text-xs leading-relaxed text-[#52607A]">
                No study rooms yet. Click &quot;Create Study Room&quot; above to open one.
              </p>
            ) : (
              <ul className="mt-4 space-y-2.5">
                {rooms.map((room) => {
                  const isActive = activeRoom?.id === room.id;
                  return (
                    <li key={room.id}>
                      <button
                        type="button"
                        onClick={() => handleSelectRoom(room)}
                        className={`w-full rounded-lg border p-3.5 text-left transition-colors ${
                          isActive
                            ? 'border-[#1D4ED8] bg-[#EFF6FF]'
                            : 'border-[#DCE4F0] bg-[#F4F7FB]/70 hover:border-[#93C5FD]'
                        }`}
                      >
                        <p className="text-sm font-semibold text-[#111C35]">{room.title}</p>
                        <p className="mt-1 text-xs text-[#52607A]">
                          {room.subject} · {room.language} · Host: {room.ownerName}
                        </p>
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>

          <AdSlot variant="sidebar" placementName="Study Rooms Sidebar" />
        </aside>

        {/* Main Room Workspace */}
        <section className="lg:col-span-8">
          {!activeRoom ? (
            <div className="flex min-h-[440px] flex-col items-center justify-center rounded-xl border border-[#DCE4F0] bg-white p-10 text-center">
              <Users className="h-10 w-10 text-[#93C5FD]" />
              <h2 className="mt-4 font-display text-2xl font-semibold text-[#111C35]">
                Select or Create a Study Room
              </h2>
              <p className="mt-2 max-w-md text-sm text-[#52607A]">
                Open any study room on the left to edit the shared revision outline and
                keep exam takeaways organized.
              </p>
            </div>
          ) : (
            <div className="space-y-6">
              <div className="rounded-xl border border-[#DCE4F0] bg-white p-6">
                <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#E6ECF5] pb-4">
                  <div>
                    <div className="flex flex-wrap items-center gap-2 text-xs text-[#52607A]">
                      <span className="font-semibold text-[#1D4ED8]">{activeRoom.subject}</span>
                      <span aria-hidden="true">·</span>
                      <span>{activeRoom.language}</span>
                      <span aria-hidden="true">·</span>
                      <span>{activeRoom.examFocus}</span>
                    </div>
                    <h2 className="mt-1.5 font-display text-2xl font-semibold text-[#111C35]">
                      {activeRoom.title}
                    </h2>
                    <p className="mt-1 text-sm text-[#52607A]">{activeRoom.description}</p>
                  </div>
                  <button
                    type="button"
                    onClick={handleSaveOutline}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[#1D4ED8] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1E40AF] whitespace-nowrap shrink-0"
                  >
                    <Save className="h-3.5 w-3.5" />
                    Save Outline
                  </button>
                </div>

                {outlineSavedNotice && (
                  <p className="mt-3 text-xs font-medium text-emerald-700">
                    {outlineSavedNotice}
                  </p>
                )}

                <label className="mt-4 block text-xs font-semibold text-[#334155]">
                  Shared Revision Outline
                </label>
                <textarea
                  rows={8}
                  value={sharedOutlineDraft}
                  onChange={(e) => setSharedOutlineDraft(e.target.value)}
                  className="mt-2 w-full rounded-lg border border-[#DCE4F0] bg-[#F4F7FB] p-3.5 font-mono text-xs leading-relaxed text-[#111C35] focus:border-[#1D4ED8] focus:bg-white focus:outline-none"
                />
              </div>

              {/* Room Notes Feed */}
              <div className="rounded-xl border border-[#DCE4F0] bg-white p-6">
                <h3 className="text-sm font-semibold text-[#111C35]">
                  Room Notes &amp; Revision Feed
                </h3>
                <div className="mt-4 max-h-72 space-y-3 overflow-y-auto pr-1">
                  {activeRoom.messages.length === 0 ? (
                    <p className="text-xs text-[#52607A]">
                      No notes in this room yet. Add a key takeaway or doubt below.
                    </p>
                  ) : (
                    activeRoom.messages.map((m) => (
                      <div
                        key={m.id}
                        className="rounded-lg border border-[#DCE4F0] bg-[#F4F7FB] p-3.5 text-sm"
                      >
                        <div className="flex items-center justify-between text-xs text-[#52607A]">
                          <span className="font-semibold text-[#1D4ED8]">{m.authorName}</span>
                          <span className="capitalize">{m.kind}</span>
                        </div>
                        <p className="mt-1 text-[#111C35]">{m.text}</p>
                      </div>
                    ))
                  )}
                </div>

                <form
                  onSubmit={handleSendMessage}
                  className="mt-4 flex flex-wrap gap-2 border-t border-[#E6ECF5] pt-4"
                >
                  <select
                    value={msgKind}
                    onChange={(e) =>
                      setMsgKind(e.target.value as 'note' | 'question' | 'resource')
                    }
                    className="rounded-lg border border-[#DCE4F0] bg-white px-3 py-2 text-xs text-[#111C35]"
                  >
                    <option value="note">Note</option>
                    <option value="question">Question</option>
                    <option value="resource">Topic Tip</option>
                  </select>
                  <input
                    type="text"
                    value={msgText}
                    onChange={(e) => setMsgText(e.target.value)}
                    placeholder="Share a summary insight, mnemonic, or question..."
                    className="min-w-[200px] flex-1 rounded-lg border border-[#DCE4F0] bg-[#F4F7FB] px-3 py-2 text-sm text-[#111C35] focus:border-[#1D4ED8] focus:bg-white focus:outline-none"
                  />
                  <button
                    type="submit"
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[#1D4ED8] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1E40AF]"
                  >
                    <Send className="h-3.5 w-3.5" />
                    Add Note
                  </button>
                </form>
              </div>
            </div>
          )}
        </section>
      </div>

      <AdSlot
        variant="leaderboard"
        placementName="Study Rooms Bottom Leaderboard"
        className="mt-10"
      />
    </div>
  );
};
