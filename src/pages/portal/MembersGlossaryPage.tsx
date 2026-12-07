import { useMemo, useState } from "react";
import {
  Award,
  BookOpen,
  FileSignature,
  Pencil,
  Plus,
  Search,
  Trash2,
  Users,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { useCms } from "../../context/CmsContext";
import { useI18n } from "../../context/I18nContext";
import { ConfirmDialog, Modal } from "../../components/ui/Modal";
import { Tabs } from "../../components/ui/Tabs";
import type {
  GlossaryEntry,
  MemberOrg,
  ParliamentarySignatory,
} from "../../types/cms";
import { todayIsoDate } from "../../utils/date";
import { PortalHero, RestrictedNotice } from "./portalShared";

export default function MembersGlossaryPage() {
  const { can } = useAuth();
  const {
    cmsState,
    upsertMember,
    deleteMember,
    upsertGlossaryEntry,
    deleteGlossaryEntry,
    upsertSignatory,
    deleteSignatory,
  } = useCms();
  const { pack } = useI18n();

  const canMembers = can("manage_members");
  const canGlossary = can("manage_glossary");
  const canSignatories = can("manage_signatories");

  const [activeTab, setActiveTab] = useState("members");
  const [search, setSearch] = useState("");

  // Member Modal
  const [memberModalOpen, setMemberModalOpen] = useState(false);
  const [editingMemberId, setEditingMemberId] = useState<string | null>(null);
  const [mName, setMName] = useState("");
  const [mCountry, setMCountry] = useState("");
  const [mRegion, setMRegion] = useState("Europe");
  const [mFocus, setMFocus] = useState("");
  const [mWebsite, setMWebsite] = useState("");
  const [mSteering, setMSteering] = useState(false);

  // Glossary Modal
  const [glossaryModalOpen, setGlossaryModalOpen] = useState(false);
  const [editingGlossaryId, setEditingGlossaryId] = useState<string | null>(null);
  const [gTerm, setGTerm] = useState("");
  const [gShort, setGShort] = useState("");
  const [gFull, setGFull] = useState("");

  // Signatory Modal
  const [sigModalOpen, setSigModalOpen] = useState(false);
  const [editingSigId, setEditingSigId] = useState<string | null>(null);
  const [sName, setSName] = useState("");
  const [sRole, setSRole] = useState("Member of Parliament");
  const [sParliament, setSParliament] = useState("");
  const [sCountry, setSCountry] = useState("");
  const [sDate, setSDate] = useState(todayIsoDate());

  const [deleteTarget, setDeleteTarget] = useState<{
    kind: "member" | "glossary" | "signatory";
    id: string;
    label: string;
  } | null>(null);

  const q = search.trim().toLowerCase();

  const filteredMembers = useMemo(
    () =>
      cmsState.members.filter(
        (m) =>
          !q ||
          m.name.toLowerCase().includes(q) ||
          m.country.toLowerCase().includes(q) ||
          m.region.toLowerCase().includes(q)
      ),
    [cmsState.members, q]
  );

  const filteredGlossary = useMemo(
    () =>
      cmsState.glossary.filter(
        (g) =>
          !q ||
          g.term.toLowerCase().includes(q) ||
          g.shortDef.toLowerCase().includes(q)
      ),
    [cmsState.glossary, q]
  );

  const filteredSignatories = useMemo(
    () =>
      cmsState.signatories.filter(
        (s) =>
          !q ||
          s.name.toLowerCase().includes(q) ||
          s.country.toLowerCase().includes(q) ||
          s.parliament.toLowerCase().includes(q)
      ),
    [cmsState.signatories, q]
  );

  const openAddMember = () => {
    setEditingMemberId(null);
    setMName("");
    setMCountry("");
    setMRegion("Europe");
    setMFocus("");
    setMWebsite("");
    setMSteering(false);
    setMemberModalOpen(true);
  };

  const openEditMember = (m: MemberOrg) => {
    setEditingMemberId(m.id);
    setMName(m.name);
    setMCountry(m.country);
    setMRegion(m.region);
    setMFocus(m.focus);
    setMWebsite(m.website ?? "");
    setMSteering(m.steeringCommittee);
    setMemberModalOpen(true);
  };

  const saveMember = (e: React.FormEvent) => {
    e.preventDefault();
    if (!canMembers || !mName.trim()) return;
    const existing = cmsState.members.find((m) => m.id === editingMemberId);
    upsertMember({
      id: editingMemberId ?? `mem-${Date.now()}`,
      name: mName.trim(),
      country: mCountry.trim() || "Global",
      region: mRegion.trim() || "Europe",
      lat: existing?.lat ?? 48.85,
      lng: existing?.lng ?? 2.35,
      focus: mFocus.trim() || "Civilian protection and EWIPA advocacy",
      website: mWebsite.trim() || null,
      inewProfileUrl: existing?.inewProfileUrl,
      steeringCommittee: mSteering,
      category: mSteering ? "Steering Committee" : "Member Organization",
      status: "published",
    });
    setMemberModalOpen(false);
  };

  const toggleSteering = (m: MemberOrg) => {
    if (!canMembers) return;
    const nextSteering = !m.steeringCommittee;
    upsertMember({
      ...m,
      steeringCommittee: nextSteering,
      category: nextSteering ? "Steering Committee" : "Member Organization",
    });
  };

  const openAddGlossary = () => {
    setEditingGlossaryId(null);
    setGTerm("");
    setGShort("");
    setGFull("");
    setGlossaryModalOpen(true);
  };

  const openEditGlossary = (g: GlossaryEntry) => {
    setEditingGlossaryId(g.id);
    setGTerm(g.term);
    setGShort(g.shortDef);
    setGFull(g.fullDef);
    setGlossaryModalOpen(true);
  };

  const saveGlossary = (e: React.FormEvent) => {
    e.preventDefault();
    if (!canGlossary || !gTerm.trim()) return;
    upsertGlossaryEntry({
      id: editingGlossaryId ?? `gl-${Date.now()}`,
      term: gTerm.trim(),
      shortDef: gShort.trim(),
      fullDef: gFull.trim() || gShort.trim(),
    });
    setGlossaryModalOpen(false);
  };

  const openAddSig = () => {
    setEditingSigId(null);
    setSName("");
    setSRole("Member of Parliament");
    setSParliament("");
    setSCountry("");
    setSDate(todayIsoDate());
    setSigModalOpen(true);
  };

  const openEditSig = (s: ParliamentarySignatory) => {
    setEditingSigId(s.id);
    setSName(s.name);
    setSRole(s.role);
    setSParliament(s.parliament);
    setSCountry(s.country);
    setSDate(s.signedDate);
    setSigModalOpen(true);
  };

  const saveSignatory = (e: React.FormEvent) => {
    e.preventDefault();
    if (!canSignatories || !sName.trim()) return;
    upsertSignatory({
      id: editingSigId ?? `sig-${Date.now()}`,
      name: sName.trim(),
      role: sRole.trim() || "Member of Parliament",
      parliament: sParliament.trim() || "National Parliament",
      country: sCountry.trim() || "Global",
      signedDate: sDate || todayIsoDate(),
    });
    setSigModalOpen(false);
  };

  const handleConfirmDelete = () => {
    if (!deleteTarget) return;
    if (deleteTarget.kind === "member") deleteMember(deleteTarget.id);
    else if (deleteTarget.kind === "glossary") deleteGlossaryEntry(deleteTarget.id);
    else deleteSignatory(deleteTarget.id);
    setDeleteTarget(null);
  };

  return (
    <div className="space-y-6">
      <PortalHero
        eyebrow="Network Directory & Reference"
        title={pack.portal.navMembers}
        subtitle="Manage INEW's ~58 Member Organisations (including Steering Committee badges), site-wide Hover Glossary terms, and International Parliamentary Appeal signatories."
      />

      {!canMembers && !canGlossary && !canSignatories && (
        <RestrictedNotice
          requiredRoles="Super Admin, Editorial Lead, Monitor Researcher"
          message="Network & Glossary management is restricted to Secretariat staff and researchers."
        />
      )}

      <div className="relative flex items-center rounded-2xl border border-[#1C2124]/12 bg-white p-2 shadow-xs">
        <Search className="pointer-events-none absolute start-5 h-4 w-4 text-[#4B5358]" aria-hidden="true" />
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Filter members, glossary terms, or signatories..."
          aria-label="Filter network, glossary, or signatories"
          className="w-full min-h-[42px] rounded-xl bg-transparent py-2 ps-10 pe-3 text-sm outline-none"
        />
      </div>

      <Tabs
        activeId={activeTab}
        onChange={setActiveTab}
        ariaLabel="Members, Glossary and Signatories"
        items={[
          {
            id: "members",
            label: "Member Organisations",
            badge: cmsState.members.length,
            icon: <Users className="h-4 w-4" aria-hidden="true" />,
            content: (
              <div className="rounded-2xl border border-[#1C2124]/12 bg-white p-5 shadow-xs space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#1C2124]/10 pb-3">
                  <div>
                    <h2 className="font-editorial text-lg font-bold text-[#1C2124]">
                      INEW Member Organisations Directory ({filteredMembers.length})
                    </h2>
                    <p className="text-xs text-[#4B5358]">
                      Toggle Steering Committee governance status or edit member focus areas.
                    </p>
                  </div>
                  <button
                    type="button"
                    disabled={!canMembers}
                    onClick={openAddMember}
                    className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-[#1C2124] px-3.5 py-1.5 text-xs font-bold text-[#FFD357] disabled:opacity-45"
                  >
                    <Plus className="h-4 w-4" aria-hidden="true" />
                    <span>Add Member Org</span>
                  </button>
                </div>

                <div className="grid gap-3 md:grid-cols-2">
                  {filteredMembers.map((m) => (
                    <div
                      key={m.id}
                      className="flex flex-col justify-between rounded-2xl border border-[#1C2124]/12 bg-[#FAF8F4] p-4"
                    >
                      <div>
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="font-bold text-sm text-[#1C2124]">{m.name}</span>
                          {m.steeringCommittee && (
                            <span className="inline-flex items-center gap-1 rounded-full bg-[#FFF6DC] border border-[#FFD357] px-2 py-0.5 text-[10px] font-extrabold text-[#1C2124]">
                              <Award className="h-3 w-3" aria-hidden="true" />
                              Steering Committee
                            </span>
                          )}
                        </div>
                        <div className="mt-0.5 text-xs font-semibold text-[#0369A1]">
                          {m.country} · {m.region}
                        </div>
                        <p className="mt-1.5 text-xs text-[#4B5358] line-clamp-2">{m.focus}</p>
                      </div>

                      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#1C2124]/8">
                        <button
                          type="button"
                          disabled={!canMembers}
                          onClick={() => toggleSteering(m)}
                          className="rounded-lg border border-[#1C2124]/15 bg-white px-2.5 py-1 text-[11px] font-bold text-[#1C2124] hover:bg-[#FFF6DC] disabled:opacity-45"
                        >
                          {m.steeringCommittee ? "Remove Steering" : "Set Steering"}
                        </button>
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            disabled={!canMembers}
                            aria-label={`Edit ${m.name}`}
                            onClick={() => openEditMember(m)}
                            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#1C2124]/12 bg-white disabled:opacity-35"
                          >
                            <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            disabled={!canMembers}
                            aria-label={`Delete ${m.name}`}
                            onClick={() =>
                              setDeleteTarget({ kind: "member", id: m.id, label: m.name })
                            }
                            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#B91C1C]/20 bg-white text-[#B91C1C] disabled:opacity-35"
                          >
                            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ),
          },
          {
            id: "glossary",
            label: "Glossary Terms",
            badge: cmsState.glossary.length,
            icon: <BookOpen className="h-4 w-4" aria-hidden="true" />,
            content: (
              <div className="rounded-2xl border border-[#1C2124]/12 bg-white p-5 shadow-xs space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#1C2124]/10 pb-3">
                  <div>
                    <h2 className="font-editorial text-lg font-bold text-[#1C2124]">
                      Site-Wide Hover Glossary ({filteredGlossary.length})
                    </h2>
                    <p className="text-xs text-[#4B5358]">
                      Powers interactive hover &amp; keyboard definitions across Issue, Declaration, and Explainer pages.
                    </p>
                  </div>
                  <button
                    type="button"
                    disabled={!canGlossary}
                    onClick={openAddGlossary}
                    className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-[#1C2124] px-3.5 py-1.5 text-xs font-bold text-[#FFD357] disabled:opacity-45"
                  >
                    <Plus className="h-4 w-4" aria-hidden="true" />
                    <span>Add Glossary Term</span>
                  </button>
                </div>

                <div className="space-y-2.5">
                  {filteredGlossary.map((g) => (
                    <div
                      key={g.id}
                      className="flex flex-wrap items-start justify-between gap-3 rounded-2xl border border-[#1C2124]/12 bg-[#FAF8F4] p-4"
                    >
                      <div className="min-w-0 flex-1">
                        <div className="font-bold text-sm text-[#1C2124]">{g.term}</div>
                        <div className="mt-0.5 text-xs font-semibold text-[#0369A1]">
                          {g.shortDef}
                        </div>
                        <p className="mt-1 text-xs text-[#4B5358]">{g.fullDef}</p>
                      </div>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          disabled={!canGlossary}
                          aria-label={`Edit ${g.term}`}
                          onClick={() => openEditGlossary(g)}
                          className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#1C2124]/12 bg-white disabled:opacity-35"
                        >
                          <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          disabled={!canGlossary}
                          aria-label={`Delete ${g.term}`}
                          onClick={() =>
                            setDeleteTarget({ kind: "glossary", id: g.id, label: g.term })
                          }
                          className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#B91C1C]/20 bg-white text-[#B91C1C] disabled:opacity-35"
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ),
          },
          {
            id: "signatories",
            label: "Parliamentary Appeal Signatories",
            badge: cmsState.signatories.length,
            icon: <FileSignature className="h-4 w-4" aria-hidden="true" />,
            content: (
              <div className="rounded-2xl border border-[#1C2124]/12 bg-white p-5 shadow-xs space-y-4">
                {!canSignatories && (
                  <RestrictedNotice
                    requiredRoles="Super Admin, Editorial Lead"
                    message="Managing Parliamentary Appeal signatories requires Admin or Editorial Lead permissions."
                  />
                )}
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#1C2124]/10 pb-3">
                  <div>
                    <h2 className="font-editorial text-lg font-bold text-[#1C2124]">
                      International Parliamentary Appeal Signatories ({filteredSignatories.length})
                    </h2>
                    <p className="text-xs text-[#4B5358]">
                      Displayed live on /take-action/parliamentarian.
                    </p>
                  </div>
                  <button
                    type="button"
                    disabled={!canSignatories}
                    onClick={openAddSig}
                    className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-[#1C2124] px-3.5 py-1.5 text-xs font-bold text-[#FFD357] disabled:opacity-45"
                  >
                    <Plus className="h-4 w-4" aria-hidden="true" />
                    <span>Add Signatory</span>
                  </button>
                </div>

                <div className="space-y-2">
                  {filteredSignatories.map((s) => (
                    <div
                      key={s.id}
                      className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#1C2124]/12 bg-[#FAF8F4] p-3.5"
                    >
                      <div>
                        <div className="font-bold text-sm text-[#1C2124]">{s.name}</div>
                        <div className="text-xs text-[#4B5358]">
                          {s.role} · {s.parliament} ({s.country}) · Signed {s.signedDate}
                        </div>
                      </div>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          disabled={!canSignatories}
                          aria-label={`Edit ${s.name}`}
                          onClick={() => openEditSig(s)}
                          className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#1C2124]/12 bg-white disabled:opacity-35"
                        >
                          <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          disabled={!canSignatories}
                          aria-label={`Delete ${s.name}`}
                          onClick={() =>
                            setDeleteTarget({ kind: "signatory", id: s.id, label: s.name })
                          }
                          className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#B91C1C]/20 bg-white text-[#B91C1C] disabled:opacity-35"
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ),
          },
        ]}
      />

      {/* Member Modal */}
      <Modal
        open={memberModalOpen}
        onClose={() => setMemberModalOpen(false)}
        title={editingMemberId ? "Edit Member Organisation" : "Add Member Organisation"}
      >
        <form onSubmit={saveMember} className="space-y-3.5">
          <div>
            <label className="mb-1 block text-xs font-bold uppercase text-[#4B5358]">
              Organisation Name
            </label>
            <input
              type="text"
              required
              value={mName}
              onChange={(e) => setMName(e.target.value)}
              className="w-full min-h-[42px] rounded-xl border border-[#1C2124]/20 px-3 py-2 text-sm"
            />
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-bold uppercase text-[#4B5358]">
                Country
              </label>
              <input
                type="text"
                required
                value={mCountry}
                onChange={(e) => setMCountry(e.target.value)}
                className="w-full min-h-[42px] rounded-xl border border-[#1C2124]/20 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold uppercase text-[#4B5358]">
                Region
              </label>
              <input
                type="text"
                required
                value={mRegion}
                onChange={(e) => setMRegion(e.target.value)}
                className="w-full min-h-[42px] rounded-xl border border-[#1C2124]/20 px-3 py-2 text-sm"
              />
            </div>
          </div>
          <div>
            <label className="mb-1 block text-xs font-bold uppercase text-[#4B5358]">
              Focus / Mandate
            </label>
            <textarea
              rows={2}
              value={mFocus}
              onChange={(e) => setMFocus(e.target.value)}
              className="w-full rounded-xl border border-[#1C2124]/20 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-bold uppercase text-[#4B5358]">
              Website URL
            </label>
            <input
              type="url"
              dir="ltr"
              value={mWebsite}
              onChange={(e) => setMWebsite(e.target.value)}
              className="w-full min-h-[42px] rounded-xl border border-[#1C2124]/20 px-3 py-2 text-sm font-mono"
            />
          </div>
          <label className="flex items-center gap-2 text-sm font-semibold">
            <input
              type="checkbox"
              checked={mSteering}
              onChange={(e) => setMSteering(e.target.checked)}
              className="h-4 w-4 accent-[#1C2124]"
            />
            <span>INEW Steering Committee Member</span>
          </label>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setMemberModalOpen(false)}
              className="min-h-[42px] rounded-xl border border-[#1C2124]/20 px-4 py-2 text-sm font-semibold"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="min-h-[42px] rounded-xl bg-[#1C2124] px-5 py-2 text-sm font-bold text-[#FFD357]"
            >
              Save Member
            </button>
          </div>
        </form>
      </Modal>

      {/* Glossary Modal */}
      <Modal
        open={glossaryModalOpen}
        onClose={() => setGlossaryModalOpen(false)}
        title={editingGlossaryId ? "Edit Glossary Term" : "Add Glossary Term"}
      >
        <form onSubmit={saveGlossary} className="space-y-3.5">
          <div>
            <label className="mb-1 block text-xs font-bold uppercase text-[#4B5358]">
              Term
            </label>
            <input
              type="text"
              required
              value={gTerm}
              onChange={(e) => setGTerm(e.target.value)}
              className="w-full min-h-[42px] rounded-xl border border-[#1C2124]/20 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-bold uppercase text-[#4B5358]">
              Short Hover Definition
            </label>
            <input
              type="text"
              required
              value={gShort}
              onChange={(e) => setGShort(e.target.value)}
              className="w-full min-h-[42px] rounded-xl border border-[#1C2124]/20 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-bold uppercase text-[#4B5358]">
              Full Reference Explanation
            </label>
            <textarea
              rows={3}
              value={gFull}
              onChange={(e) => setGFull(e.target.value)}
              className="w-full rounded-xl border border-[#1C2124]/20 px-3 py-2 text-sm"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setGlossaryModalOpen(false)}
              className="min-h-[42px] rounded-xl border border-[#1C2124]/20 px-4 py-2 text-sm font-semibold"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="min-h-[42px] rounded-xl bg-[#1C2124] px-5 py-2 text-sm font-bold text-[#FFD357]"
            >
              Save Term
            </button>
          </div>
        </form>
      </Modal>

      {/* Signatory Modal */}
      <Modal
        open={sigModalOpen}
        onClose={() => setSigModalOpen(false)}
        title={editingSigId ? "Edit Signatory" : "Add Parliamentary Signatory"}
      >
        <form onSubmit={saveSignatory} className="space-y-3.5">
          <div>
            <label className="mb-1 block text-xs font-bold uppercase text-[#4B5358]">
              Full Name
            </label>
            <input
              type="text"
              required
              value={sName}
              onChange={(e) => setSName(e.target.value)}
              className="w-full min-h-[42px] rounded-xl border border-[#1C2124]/20 px-3 py-2 text-sm"
            />
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-bold uppercase text-[#4B5358]">
                Role / Title
              </label>
              <input
                type="text"
                value={sRole}
                onChange={(e) => setSRole(e.target.value)}
                className="w-full min-h-[42px] rounded-xl border border-[#1C2124]/20 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold uppercase text-[#4B5358]">
                Country
              </label>
              <input
                type="text"
                required
                value={sCountry}
                onChange={(e) => setSCountry(e.target.value)}
                className="w-full min-h-[42px] rounded-xl border border-[#1C2124]/20 px-3 py-2 text-sm"
              />
            </div>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-bold uppercase text-[#4B5358]">
                Parliament / Chamber
              </label>
              <input
                type="text"
                value={sParliament}
                onChange={(e) => setSParliament(e.target.value)}
                className="w-full min-h-[42px] rounded-xl border border-[#1C2124]/20 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold uppercase text-[#4B5358]">
                Signed Date
              </label>
              <input
                type="date"
                value={sDate}
                onChange={(e) => setSDate(e.target.value)}
                className="w-full min-h-[42px] rounded-xl border border-[#1C2124]/20 px-3 py-2 text-sm"
              />
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setSigModalOpen(false)}
              className="min-h-[42px] rounded-xl border border-[#1C2124]/20 px-4 py-2 text-sm font-semibold"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="min-h-[42px] rounded-xl bg-[#1C2124] px-5 py-2 text-sm font-bold text-[#FFD357]"
            >
              Save Signatory
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
        danger
        title="Confirm Removal"
        description={`Remove "${deleteTarget?.label ?? ""}"?`}
        confirmLabel="Remove"
      />
    </div>
  );
}
