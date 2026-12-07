import { useEffect, useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  ExternalLink,
  Eye,
  EyeOff,
  FolderPlus,
  Navigation,
  Pencil,
  Plus,
  Trash2,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { useCms } from "../../context/CmsContext";
import { useI18n } from "../../context/I18nContext";
import { useRouter } from "../../context/RouterContext";
import { ConfirmDialog, Modal } from "../../components/ui/Modal";
import { Tabs } from "../../components/ui/Tabs";
import type { NavChildItem, NavMenuGroup, TopBarLink } from "../../types/cms";
import type { LocalizedString } from "../../types/i18n";
import {
  MultilingualLocalizedInput,
  PortalHero,
  RestrictedNotice,
} from "./portalShared";

function swapOrder<T extends { order: number }>(list: T[], index: number, delta: -1 | 1): T[] {
  const targetIdx = index + delta;
  if (targetIdx < 0 || targetIdx >= list.length) return list;
  const copy = [...list];
  const temp = copy[index];
  copy[index] = copy[targetIdx];
  copy[targetIdx] = temp;
  return copy.map((item, i) => ({ ...item, order: i + 1 }));
}

export default function MenuNavControllerPage() {
  const { can } = useAuth();
  const {
    cmsState,
    resetCounter,
    updateNavigationMenus,
    updateTopBarLinks,
  } = useCms();
  const { resolveText, pack } = useI18n();
  const { navigate } = useRouter();

  const canManage = can("manage_menus");
  const [activeTab, setActiveTab] = useState("primary");
  const [selectedGroupId, setSelectedGroupId] = useState<string>(
    cmsState.navigationMenus[0]?.id ?? ""
  );

  // Sync selected group on resetCounter or menu changes
  useEffect(() => {
    if (
      !cmsState.navigationMenus.some((g) => g.id === selectedGroupId) &&
      cmsState.navigationMenus.length > 0
    ) {
      setSelectedGroupId(cmsState.navigationMenus[0].id);
    }
  }, [cmsState.navigationMenus, selectedGroupId, resetCounter]);

  // Group edit modal
  const [groupModalOpen, setGroupModalOpen] = useState(false);
  const [editingGroupId, setEditingGroupId] = useState<string | null>(null);
  const [groupLabel, setGroupLabel] = useState<LocalizedString>({ en: "" });
  const [groupTo, setGroupTo] = useState("/issue");
  const [groupVisible, setGroupVisible] = useState(true);

  // Child item edit modal
  const [childModalOpen, setChildModalOpen] = useState(false);
  const [editingChildId, setEditingChildId] = useState<string | null>(null);
  const [childLabel, setChildLabel] = useState<LocalizedString>({ en: "" });
  const [childDesc, setChildDesc] = useState<LocalizedString>({ en: "" });
  const [childBadge, setChildBadge] = useState<LocalizedString>({ en: "" });
  const [childTo, setChildTo] = useState("/");
  const [childExternal, setChildExternal] = useState(false);
  const [childVisible, setChildVisible] = useState(true);

  // Top bar link edit modal
  const [topModalOpen, setTopModalOpen] = useState(false);
  const [editingTopId, setEditingTopId] = useState<string | null>(null);
  const [topLabel, setTopLabel] = useState<LocalizedString>({ en: "" });
  const [topTo, setTopTo] = useState("/");
  const [topExternal, setTopExternal] = useState(false);
  const [topVisible, setTopVisible] = useState(true);

  // Delete confirm
  const [deleteTarget, setDeleteTarget] = useState<{
    kind: "group" | "child" | "top";
    id: string;
    label: string;
  } | null>(null);

  const selectedGroup =
    cmsState.navigationMenus.find((g) => g.id === selectedGroupId) ??
    cmsState.navigationMenus[0];

  const openAddGroup = () => {
    if (!canManage) return;
    setEditingGroupId(null);
    setGroupLabel({ en: "" });
    setGroupTo("/resources");
    setGroupVisible(true);
    setGroupModalOpen(true);
  };

  const openEditGroup = (g: NavMenuGroup) => {
    if (!canManage) return;
    setEditingGroupId(g.id);
    setGroupLabel({ ...g.label });
    setGroupTo(g.to);
    setGroupVisible(g.visible);
    setGroupModalOpen(true);
  };

  const handleSaveGroup = (e: React.FormEvent) => {
    e.preventDefault();
    if (!canManage || !groupLabel.en.trim()) return;
    if (editingGroupId) {
      const next = cmsState.navigationMenus.map((g) =>
        g.id === editingGroupId
          ? { ...g, label: groupLabel, to: groupTo.trim() || "/", visible: groupVisible }
          : g
      );
      updateNavigationMenus(next);
    } else {
      const newGroup: NavMenuGroup = {
        id: `nav-${Date.now()}`,
        label: groupLabel,
        to: groupTo.trim() || "/",
        visible: groupVisible,
        order: cmsState.navigationMenus.length + 1,
        children: [],
      };
      updateNavigationMenus([...cmsState.navigationMenus, newGroup]);
      setSelectedGroupId(newGroup.id);
    }
    setGroupModalOpen(false);
  };

  const openAddChild = () => {
    if (!canManage || !selectedGroup) return;
    setEditingChildId(null);
    setChildLabel({ en: "" });
    setChildDesc({ en: "" });
    setChildBadge({ en: "" });
    setChildTo("/declaration");
    setChildExternal(false);
    setChildVisible(true);
    setChildModalOpen(true);
  };

  const openEditChild = (item: NavChildItem) => {
    if (!canManage) return;
    setEditingChildId(item.id);
    setChildLabel({ ...item.label });
    setChildDesc(item.description ? { ...item.description } : { en: "" });
    setChildBadge(item.badge ? { ...item.badge } : { en: "" });
    setChildTo(item.to);
    setChildExternal(Boolean(item.external));
    setChildVisible(item.visible);
    setChildModalOpen(true);
  };

  const handleSaveChild = (e: React.FormEvent) => {
    e.preventDefault();
    if (!canManage || !selectedGroup || !childLabel.en.trim()) return;
    const cleanedDesc = childDesc.en.trim() ? childDesc : undefined;
    const cleanedBadge = childBadge.en.trim() ? childBadge : undefined;

    const nextMenus = cmsState.navigationMenus.map((g) => {
      if (g.id !== selectedGroup.id) return g;
      if (editingChildId) {
        return {
          ...g,
          children: g.children.map((c) =>
            c.id === editingChildId
              ? {
                  ...c,
                  label: childLabel,
                  description: cleanedDesc,
                  badge: cleanedBadge,
                  to: childTo.trim() || "/",
                  external: childExternal,
                  visible: childVisible,
                }
              : c
          ),
        };
      }
      const nextChild: NavChildItem = {
        id: `nav-item-${Date.now()}`,
        label: childLabel,
        description: cleanedDesc,
        badge: cleanedBadge,
        to: childTo.trim() || "/",
        external: childExternal,
        visible: childVisible,
        order: g.children.length + 1,
      };
      return { ...g, children: [...g.children, nextChild] };
    });

    updateNavigationMenus(nextMenus);
    setChildModalOpen(false);
  };

  const openAddTop = () => {
    if (!canManage) return;
    setEditingTopId(null);
    setTopLabel({ en: "" });
    setTopTo("/resources");
    setTopExternal(false);
    setTopVisible(true);
    setTopModalOpen(true);
  };

  const openEditTop = (item: TopBarLink) => {
    if (!canManage) return;
    setEditingTopId(item.id);
    setTopLabel({ ...item.label });
    setTopTo(item.to);
    setTopExternal(Boolean(item.external));
    setTopVisible(item.visible);
    setTopModalOpen(true);
  };

  const handleSaveTop = (e: React.FormEvent) => {
    e.preventDefault();
    if (!canManage || !topLabel.en.trim()) return;
    if (editingTopId) {
      updateTopBarLinks(
        cmsState.topBarLinks.map((l) =>
          l.id === editingTopId
            ? {
                ...l,
                label: topLabel,
                to: topTo.trim() || "/",
                external: topExternal,
                visible: topVisible,
              }
            : l
        )
      );
    } else {
      updateTopBarLinks([
        ...cmsState.topBarLinks,
        {
          id: `top-${Date.now()}`,
          label: topLabel,
          to: topTo.trim() || "/",
          external: topExternal,
          visible: topVisible,
          order: cmsState.topBarLinks.length + 1,
        },
      ]);
    }
    setTopModalOpen(false);
  };

  const confirmDelete = () => {
    if (!deleteTarget || !canManage) return;
    if (deleteTarget.kind === "group") {
      const next = cmsState.navigationMenus
        .filter((g) => g.id !== deleteTarget.id)
        .map((g, idx) => ({ ...g, order: idx + 1 }));
      updateNavigationMenus(next);
    } else if (deleteTarget.kind === "child" && selectedGroup) {
      const next = cmsState.navigationMenus.map((g) =>
        g.id === selectedGroup.id
          ? {
              ...g,
              children: g.children
                .filter((c) => c.id !== deleteTarget.id)
                .map((c, idx) => ({ ...c, order: idx + 1 })),
            }
          : g
      );
      updateNavigationMenus(next);
    } else if (deleteTarget.kind === "top") {
      const next = cmsState.topBarLinks
        .filter((l) => l.id !== deleteTarget.id)
        .map((l, idx) => ({ ...l, order: idx + 1 }));
      updateTopBarLinks(next);
    }
    setDeleteTarget(null);
  };

  const primaryTabContent = (
    <div className="grid gap-6 lg:grid-cols-12">
      {/* Left: Parent Menu Groups */}
      <div className="lg:col-span-5 rounded-2xl border border-[#1C2124]/12 bg-white p-4 shadow-xs space-y-3">
        <div className="flex items-center justify-between gap-2 border-b border-[#1C2124]/10 pb-3">
          <div>
            <h2 className="font-editorial text-lg font-bold text-[#1C2124]">
              Header Menu Groups
            </h2>
            <p className="text-xs text-[#4B5358]">
              Top-level dropdown triggers in PublicHeader
            </p>
          </div>
          <button
            type="button"
            disabled={!canManage}
            onClick={openAddGroup}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-[#1C2124] px-3 py-1.5 text-xs font-bold text-[#FFD357] hover:bg-[#2C3236] disabled:opacity-45 disabled:cursor-not-allowed"
          >
            <FolderPlus className="h-4 w-4" aria-hidden="true" />
            <span>Add Group</span>
          </button>
        </div>

        <div className="space-y-2">
          {cmsState.navigationMenus.map((group, idx) => {
            const active = selectedGroup?.id === group.id;
            return (
              <div
                key={group.id}
                className={`rounded-2xl border p-3 transition-colors ${
                  active
                    ? "border-[#1C2124] bg-[#FFF6DC]"
                    : "border-[#1C2124]/12 bg-[#FAF8F4] hover:border-[#1C2124]/30"
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => setSelectedGroupId(group.id)}
                    className="min-w-0 flex-1 text-start"
                  >
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-sm text-[#1C2124] truncate">
                        {resolveText(group.label)}
                      </span>
                      {!group.visible && (
                        <span className="rounded-full bg-[#1C2124]/10 px-2 py-0.5 text-[10px] font-bold text-[#4B5358]">
                          Hidden
                        </span>
                      )}
                    </div>
                    <div className="mt-0.5 flex items-center gap-2 text-xs text-[#4B5358]">
                      <bdi dir="ltr" className="font-mono">
                        {group.to}
                      </bdi>
                      <span>· {group.children.length} items</span>
                    </div>
                  </button>

                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      disabled={!canManage || idx === 0}
                      aria-label={`Move ${group.label.en} up`}
                      onClick={() =>
                        updateNavigationMenus(swapOrder(cmsState.navigationMenus, idx, -1))
                      }
                      className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#1C2124]/12 bg-white text-[#1C2124] hover:bg-[#FAF8F4] disabled:opacity-35"
                    >
                      <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      disabled={!canManage || idx === cmsState.navigationMenus.length - 1}
                      aria-label={`Move ${group.label.en} down`}
                      onClick={() =>
                        updateNavigationMenus(swapOrder(cmsState.navigationMenus, idx, 1))
                      }
                      className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#1C2124]/12 bg-white text-[#1C2124] hover:bg-[#FAF8F4] disabled:opacity-35"
                    >
                      <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      disabled={!canManage}
                      aria-label={group.visible ? "Hide group" : "Show group"}
                      onClick={() =>
                        updateNavigationMenus(
                          cmsState.navigationMenus.map((g) =>
                            g.id === group.id ? { ...g, visible: !g.visible } : g
                          )
                        )
                      }
                      className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#1C2124]/12 bg-white text-[#1C2124] hover:bg-[#FAF8F4] disabled:opacity-35"
                    >
                      {group.visible ? (
                        <Eye className="h-3.5 w-3.5 text-[#15803D]" aria-hidden="true" />
                      ) : (
                        <EyeOff className="h-3.5 w-3.5 text-[#B91C1C]" aria-hidden="true" />
                      )}
                    </button>
                    <button
                      type="button"
                      disabled={!canManage}
                      aria-label={`Edit ${group.label.en}`}
                      onClick={() => openEditGroup(group)}
                      className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#1C2124]/12 bg-white text-[#1C2124] hover:bg-[#FAF8F4] disabled:opacity-35"
                    >
                      <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      disabled={!canManage}
                      aria-label={`Delete ${group.label.en}`}
                      onClick={() =>
                        setDeleteTarget({
                          kind: "group",
                          id: group.id,
                          label: group.label.en,
                        })
                      }
                      className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#B91C1C]/20 bg-white text-[#B91C1C] hover:bg-[#FEF2F2] disabled:opacity-35"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Right: Nested Dropdown Items */}
      <div className="lg:col-span-7 rounded-2xl border border-[#1C2124]/12 bg-white p-5 shadow-xs space-y-4">
        {selectedGroup ? (
          <>
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#1C2124]/10 pb-3">
              <div>
                <div className="text-xs font-bold uppercase tracking-wider rtl:tracking-normal text-[#0369A1]">
                  Dropdown Panel Items
                </div>
                <h2 className="font-editorial text-xl font-bold text-[#1C2124]">
                  {resolveText(selectedGroup.label)}
                </h2>
              </div>
              <button
                type="button"
                disabled={!canManage}
                onClick={openAddChild}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-[#1C2124] px-3.5 py-1.5 text-xs font-bold text-[#FFD357] hover:bg-[#2C3236] disabled:opacity-45 disabled:cursor-not-allowed"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                <span>Add Dropdown Link</span>
              </button>
            </div>

            {selectedGroup.children.length === 0 ? (
              <div className="rounded-xl border border-dashed border-[#1C2124]/15 bg-[#FAF8F4] p-6 text-center text-sm text-[#4B5358]">
                No dropdown links in this group yet. Add a child link to display a dropdown menu in the Public Header.
              </div>
            ) : (
              <div className="space-y-2.5">
                {selectedGroup.children.map((child, idx) => (
                  <div
                    key={child.id}
                    className={`rounded-2xl border p-3.5 ${
                      child.visible
                        ? "border-[#1C2124]/12 bg-[#FAF8F4]"
                        : "border-[#F59E0B]/40 bg-[#FFFBEB]"
                    }`}
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-bold text-sm text-[#1C2124]">
                            {resolveText(child.label)}
                          </span>
                          {child.badge && (
                            <span className="rounded-full bg-[#FFD357] px-2 py-0.5 text-[10px] font-extrabold text-[#1C2124]">
                              {resolveText(child.badge)}
                            </span>
                          )}
                          {!child.visible && (
                            <span className="rounded-full bg-[#FEF3C7] px-2 py-0.5 text-[10px] font-bold text-[#92400E]">
                              Hidden
                            </span>
                          )}
                          {child.external && (
                            <span className="inline-flex items-center gap-1 rounded-full bg-[#E0F2FE] px-2 py-0.5 text-[10px] font-bold text-[#0369A1]">
                              <ExternalLink className="h-3 w-3" aria-hidden="true" />
                              External
                            </span>
                          )}
                        </div>
                        {child.description && (
                          <p className="mt-1 text-xs text-[#4B5358]">
                            {resolveText(child.description)}
                          </p>
                        )}
                        <bdi
                          dir="ltr"
                          className="mt-1 inline-block font-mono text-[11px] font-semibold text-[#0369A1]"
                        >
                          {child.to}
                        </bdi>
                      </div>

                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          disabled={!canManage || idx === 0}
                          aria-label={`Move ${child.label.en} up`}
                          onClick={() =>
                            updateNavigationMenus(
                              cmsState.navigationMenus.map((g) =>
                                g.id === selectedGroup.id
                                  ? { ...g, children: swapOrder(g.children, idx, -1) }
                                  : g
                              )
                            )
                          }
                          className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#1C2124]/12 bg-white text-[#1C2124] hover:bg-[#FFF6DC] disabled:opacity-35"
                        >
                          <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          disabled={!canManage || idx === selectedGroup.children.length - 1}
                          aria-label={`Move ${child.label.en} down`}
                          onClick={() =>
                            updateNavigationMenus(
                              cmsState.navigationMenus.map((g) =>
                                g.id === selectedGroup.id
                                  ? { ...g, children: swapOrder(g.children, idx, 1) }
                                  : g
                              )
                            )
                          }
                          className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#1C2124]/12 bg-white text-[#1C2124] hover:bg-[#FFF6DC] disabled:opacity-35"
                        >
                          <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          disabled={!canManage}
                          aria-label={child.visible ? "Hide item" : "Show item"}
                          onClick={() =>
                            updateNavigationMenus(
                              cmsState.navigationMenus.map((g) =>
                                g.id === selectedGroup.id
                                  ? {
                                      ...g,
                                      children: g.children.map((c) =>
                                        c.id === child.id ? { ...c, visible: !c.visible } : c
                                      ),
                                    }
                                  : g
                              )
                            )
                          }
                          className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#1C2124]/12 bg-white text-[#1C2124] hover:bg-[#FFF6DC] disabled:opacity-35"
                        >
                          {child.visible ? (
                            <Eye className="h-3.5 w-3.5 text-[#15803D]" aria-hidden="true" />
                          ) : (
                            <EyeOff className="h-3.5 w-3.5 text-[#B91C1C]" aria-hidden="true" />
                          )}
                        </button>
                        <button
                          type="button"
                          disabled={!canManage}
                          aria-label={`Edit ${child.label.en}`}
                          onClick={() => openEditChild(child)}
                          className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#1C2124]/12 bg-white text-[#1C2124] hover:bg-[#FFF6DC] disabled:opacity-35"
                        >
                          <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          disabled={!canManage}
                          aria-label={`Delete ${child.label.en}`}
                          onClick={() =>
                            setDeleteTarget({
                              kind: "child",
                              id: child.id,
                              label: child.label.en,
                            })
                          }
                          className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#B91C1C]/20 bg-white text-[#B91C1C] hover:bg-[#FEF2F2] disabled:opacity-35"
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </>
        ) : (
          <p className="text-sm text-[#4B5358]">Select or create a menu group.</p>
        )}
      </div>
    </div>
  );

  const topBarTabContent = (
    <div className="rounded-2xl border border-[#1C2124]/12 bg-white p-5 shadow-xs space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#1C2124]/10 pb-3">
        <div>
          <h2 className="font-editorial text-lg font-bold text-[#1C2124]">
            Top Utility Bar Links
          </h2>
          <p className="text-xs text-[#4B5358]">
            Dark charcoal bar above the main header (`About INEW`, `Resources`, `Latest`, etc.)
          </p>
        </div>
        <button
          type="button"
          disabled={!canManage}
          onClick={openAddTop}
          className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-[#1C2124] px-3.5 py-1.5 text-xs font-bold text-[#FFD357] hover:bg-[#2C3236] disabled:opacity-45 disabled:cursor-not-allowed"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>Add Top Link</span>
        </button>
      </div>

      <div className="space-y-2.5">
        {cmsState.topBarLinks.map((link, idx) => (
          <div
            key={link.id}
            className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#1C2124]/12 bg-[#FAF8F4] p-3.5"
          >
            <div>
              <div className="flex items-center gap-2">
                <span className="font-bold text-sm text-[#1C2124]">
                  {resolveText(link.label)}
                </span>
                {!link.visible && (
                  <span className="rounded-full bg-[#FEF3C7] px-2 py-0.5 text-[10px] font-bold text-[#92400E]">
                    Hidden
                  </span>
                )}
              </div>
              <bdi dir="ltr" className="font-mono text-xs text-[#0369A1]">
                {link.to}
              </bdi>
            </div>
            <div className="flex items-center gap-1">
              <button
                type="button"
                disabled={!canManage || idx === 0}
                aria-label={`Move ${link.label.en} up`}
                onClick={() => updateTopBarLinks(swapOrder(cmsState.topBarLinks, idx, -1))}
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#1C2124]/12 bg-white disabled:opacity-35"
              >
                <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
              <button
                type="button"
                disabled={!canManage || idx === cmsState.topBarLinks.length - 1}
                aria-label={`Move ${link.label.en} down`}
                onClick={() => updateTopBarLinks(swapOrder(cmsState.topBarLinks, idx, 1))}
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#1C2124]/12 bg-white disabled:opacity-35"
              >
                <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
              <button
                type="button"
                disabled={!canManage}
                aria-label={link.visible ? "Hide top link" : "Show top link"}
                onClick={() =>
                  updateTopBarLinks(
                    cmsState.topBarLinks.map((l) =>
                      l.id === link.id ? { ...l, visible: !l.visible } : l
                    )
                  )
                }
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#1C2124]/12 bg-white disabled:opacity-35"
              >
                {link.visible ? (
                  <Eye className="h-3.5 w-3.5 text-[#15803D]" aria-hidden="true" />
                ) : (
                  <EyeOff className="h-3.5 w-3.5 text-[#B91C1C]" aria-hidden="true" />
                )}
              </button>
              <button
                type="button"
                disabled={!canManage}
                aria-label={`Edit ${link.label.en}`}
                onClick={() => openEditTop(link)}
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#1C2124]/12 bg-white disabled:opacity-35"
              >
                <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
              <button
                type="button"
                disabled={!canManage}
                aria-label={`Delete ${link.label.en}`}
                onClick={() =>
                  setDeleteTarget({ kind: "top", id: link.id, label: link.label.en })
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
  );

  const previewTabContent = (
    <div className="rounded-2xl border border-[#1C2124]/12 bg-white p-5 shadow-xs space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="font-editorial text-lg font-bold text-[#1C2124]">
            Live Public Header Blueprint
          </h2>
          <p className="text-xs text-[#4B5358]">
            Exact reflection of what visitors currently see in PublicHeader.
          </p>
        </div>
        <button
          type="button"
          onClick={() => navigate("/")}
          className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-[#1C2124] px-4 py-2 text-xs font-bold text-[#FFD357]"
        >
          <span>Test Live on Public Site</span>
          <ExternalLink className="h-3.5 w-3.5 rtl:rotate-180" aria-hidden="true" />
        </button>
      </div>

      {/* Simulated Top Utility Bar */}
      <div className="overflow-hidden rounded-2xl border border-[#1C2124]/15">
        <div className="flex flex-wrap items-center justify-between gap-2 bg-[#1C2124] px-4 py-2 text-xs text-[#FAF8F4]">
          <div className="flex flex-wrap items-center gap-3">
            {cmsState.topBarLinks
              .filter((l) => l.visible)
              .map((l) => (
                <span key={l.id} className="font-medium text-white/85">
                  {resolveText(l.label)}
                </span>
              ))}
          </div>
          <span className="text-[11px] text-[#FFD357] font-bold">
            Search · 7 Languages · Portal Gateway
          </span>
        </div>

        {/* Simulated Primary Header + Dropdown Grid */}
        <div className="bg-[#FFD357] px-4 py-3 border-b-2 border-[#1C2124]">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="font-editorial text-lg font-bold text-[#1C2124]">
              INEW / Explosive Weapons
            </span>
            <div className="flex flex-wrap items-center gap-2">
              {cmsState.navigationMenus
                .filter((g) => g.visible)
                .map((g) => (
                  <span
                    key={g.id}
                    className="rounded-lg bg-white/75 px-3 py-1.5 text-xs font-bold text-[#1C2124]"
                  >
                    {resolveText(g.label)} ({g.children.filter((c) => c.visible).length})
                  </span>
                ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="space-y-6">
      <PortalHero
        eyebrow="Live Navigation CMS"
        title={pack.portal.navMenus}
        subtitle="Manage Top Utility Bar links and Primary Header Dropdown Menus (labels across 7 languages, descriptions, badges, visibility, and order). Changes apply immediately to PublicHeader."
        actions={
          <button
            type="button"
            onClick={() => navigate("/")}
            className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl bg-[#FFD357] px-4 py-2 text-xs font-bold text-[#1C2124] hover:bg-[#FFE29A]"
          >
            <span>{pack.portal.viewPublicSite}</span>
            <ExternalLink className="h-3.5 w-3.5 rtl:rotate-180" aria-hidden="true" />
          </button>
        }
      />

      {!canManage && (
        <RestrictedNotice
          requiredRoles="Super Admin"
          message="Menu & Navigation Controller is restricted to Super Admin."
        />
      )}

      <Tabs
        activeId={activeTab}
        onChange={setActiveTab}
        ariaLabel="Navigation controller sections"
        items={[
          {
            id: "primary",
            label: "Primary Header Dropdowns",
            badge: cmsState.navigationMenus.length,
            icon: <Navigation className="h-4 w-4" aria-hidden="true" />,
            content: primaryTabContent,
          },
          {
            id: "topbar",
            label: "Top Utility Bar",
            badge: cmsState.topBarLinks.length,
            content: topBarTabContent,
          },
          {
            id: "preview",
            label: "Live Header Blueprint",
            content: previewTabContent,
          },
        ]}
      />

      {/* Group Modal */}
      <Modal
        open={groupModalOpen}
        onClose={() => setGroupModalOpen(false)}
        title={editingGroupId ? "Edit Header Menu Group" : "Add Header Menu Group"}
        size="md"
      >
        <form onSubmit={handleSaveGroup} className="space-y-4">
          <MultilingualLocalizedInput
            label="Menu Label (EN required)"
            value={groupLabel}
            onChange={setGroupLabel}
            placeholder="e.g. Policy & Law"
          />
          <div>
            <label className="mb-1 block text-xs font-bold uppercase tracking-wider rtl:tracking-normal text-[#4B5358]">
              Target Route
            </label>
            <input
              type="text"
              dir="ltr"
              required
              value={groupTo}
              onChange={(e) => setGroupTo(e.target.value)}
              placeholder="/declaration"
              className="w-full min-h-[44px] rounded-xl border border-[#1C2124]/20 px-3.5 py-2 text-sm font-mono"
            />
          </div>
          <label className="flex items-center gap-2.5 text-sm font-semibold text-[#1C2124]">
            <input
              type="checkbox"
              checked={groupVisible}
              onChange={(e) => setGroupVisible(e.target.checked)}
              className="h-4 w-4 accent-[#1C2124]"
            />
            <span>Visible in Public Header</span>
          </label>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setGroupModalOpen(false)}
              className="min-h-[42px] rounded-xl border border-[#1C2124]/20 px-4 py-2 text-sm font-semibold"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="min-h-[42px] rounded-xl bg-[#1C2124] px-5 py-2 text-sm font-bold text-[#FFD357]"
            >
              Save Menu Group
            </button>
          </div>
        </form>
      </Modal>

      {/* Child Dropdown Item Modal */}
      <Modal
        open={childModalOpen}
        onClose={() => setChildModalOpen(false)}
        title={editingChildId ? "Edit Dropdown Link" : "Add Dropdown Link"}
        size="lg"
      >
        <form onSubmit={handleSaveChild} className="space-y-4">
          <MultilingualLocalizedInput
            label="Link Label (EN required)"
            value={childLabel}
            onChange={setChildLabel}
            placeholder="e.g. Second International Conference"
          />
          <MultilingualLocalizedInput
            label="Dropdown Description (optional)"
            value={childDesc}
            onChange={setChildDesc}
            multiline
            placeholder="Short 1-line summary inside the dropdown panel..."
          />
          <MultilingualLocalizedInput
            label="Highlight Badge (optional)"
            value={childBadge}
            onChange={setChildBadge}
            placeholder="e.g. New / 92 States"
          />
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-bold uppercase tracking-wider rtl:tracking-normal text-[#4B5358]">
                Target Route or URL
              </label>
              <input
                type="text"
                dir="ltr"
                required
                value={childTo}
                onChange={(e) => setChildTo(e.target.value)}
                placeholder="/conferences"
                className="w-full min-h-[44px] rounded-xl border border-[#1C2124]/20 px-3.5 py-2 text-sm font-mono"
              />
            </div>
            <div className="flex flex-col justify-end gap-2 pb-1">
              <label className="flex items-center gap-2 text-sm font-semibold">
                <input
                  type="checkbox"
                  checked={childExternal}
                  onChange={(e) => setChildExternal(e.target.checked)}
                  className="h-4 w-4 accent-[#0369A1]"
                />
                <span>Open as external link</span>
              </label>
              <label className="flex items-center gap-2 text-sm font-semibold">
                <input
                  type="checkbox"
                  checked={childVisible}
                  onChange={(e) => setChildVisible(e.target.checked)}
                  className="h-4 w-4 accent-[#15803D]"
                />
                <span>Visible in dropdown</span>
              </label>
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setChildModalOpen(false)}
              className="min-h-[42px] rounded-xl border border-[#1C2124]/20 px-4 py-2 text-sm font-semibold"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="min-h-[42px] rounded-xl bg-[#1C2124] px-5 py-2 text-sm font-bold text-[#FFD357]"
            >
              Save Dropdown Item
            </button>
          </div>
        </form>
      </Modal>

      {/* Top Bar Link Modal */}
      <Modal
        open={topModalOpen}
        onClose={() => setTopModalOpen(false)}
        title={editingTopId ? "Edit Top Bar Link" : "Add Top Bar Link"}
        size="md"
      >
        <form onSubmit={handleSaveTop} className="space-y-4">
          <MultilingualLocalizedInput
            label="Link Label (EN required)"
            value={topLabel}
            onChange={setTopLabel}
          />
          <div>
            <label className="mb-1 block text-xs font-bold uppercase tracking-wider rtl:tracking-normal text-[#4B5358]">
              Target Route or URL
            </label>
            <input
              type="text"
              dir="ltr"
              required
              value={topTo}
              onChange={(e) => setTopTo(e.target.value)}
              className="w-full min-h-[44px] rounded-xl border border-[#1C2124]/20 px-3.5 py-2 text-sm font-mono"
            />
          </div>
          <div className="flex flex-wrap gap-4">
            <label className="flex items-center gap-2 text-sm font-semibold">
              <input
                type="checkbox"
                checked={topExternal}
                onChange={(e) => setTopExternal(e.target.checked)}
                className="h-4 w-4 accent-[#0369A1]"
              />
              <span>External link</span>
            </label>
            <label className="flex items-center gap-2 text-sm font-semibold">
              <input
                type="checkbox"
                checked={topVisible}
                onChange={(e) => setTopVisible(e.target.checked)}
                className="h-4 w-4 accent-[#15803D]"
              />
              <span>Visible</span>
            </label>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setTopModalOpen(false)}
              className="min-h-[42px] rounded-xl border border-[#1C2124]/20 px-4 py-2 text-sm font-semibold"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="min-h-[42px] rounded-xl bg-[#1C2124] px-5 py-2 text-sm font-bold text-[#FFD357]"
            >
              Save Top Bar Link
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
        danger
        title="Delete Navigation Item"
        description={`Remove "${deleteTarget?.label ?? ""}" from live public navigation?`}
        confirmLabel="Delete"
      />
    </div>
  );
}
