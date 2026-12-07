import { useMemo, useRef, useState } from "react";
import {
  Download,
  RotateCcw,
  Search,
  ShieldCheck,
  Upload,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { useCms } from "../../context/CmsContext";
import { useI18n } from "../../context/I18nContext";
import { ConfirmDialog } from "../../components/ui/Modal";
import { Select } from "../../components/ui/Select";
import { formatDateTime } from "../../utils/date";
import { PortalHero, RestrictedNotice, RoleBadge } from "./portalShared";

export default function AuditPortabilityPage() {
  const { can } = useAuth();
  const { cmsState, exportJsonBackup, importJsonState, resetDemoData } = useCms();
  const { locale, pack } = useI18n();

  const canViewAudit = can("view_audit");
  const canPortability = can("export_import");
  const canReset = can("reset_demo");

  const [query, setQuery] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");
  const [entityFilter, setEntityFilter] = useState("all");
  const [actionFilter, setActionFilter] = useState("all");
  const [resetDialogOpen, setResetDialogOpen] = useState(false);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const filteredAudit = useMemo(() => {
    const q = query.trim().toLowerCase();
    return cmsState.auditLog.filter((entry) => {
      if (roleFilter !== "all" && entry.actorRole !== roleFilter) return false;
      if (entityFilter !== "all" && entry.entityType !== entityFilter) return false;
      if (actionFilter !== "all" && entry.action !== actionFilter) return false;
      if (!q) return true;
      return (
        entry.actorName.toLowerCase().includes(q) ||
        entry.actorEmail.toLowerCase().includes(q) ||
        entry.summary.toLowerCase().includes(q)
      );
    });
  }, [cmsState.auditLog, query, roleFilter, entityFilter, actionFilter]);

  const handleImportFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        importJsonState(reader.result);
      }
    };
    reader.readAsText(file);
    e.target.value = "";
  };

  return (
    <div className="space-y-6">
      <PortalHero
        eyebrow="Article 36 Ownership & Governance"
        title={pack.portal.navAudit}
        subtitle="Filter immutable editorial & data audit events, export an Article 36 portable JSON snapshot of the entire CMS, import snapshots, or reset demo data cleanly."
      />

      {!canViewAudit && !canPortability && !canReset && (
        <RestrictedNotice
          requiredRoles="Super Admin, Monitor Researcher"
          message="Audit logs and Article 36 data portability tools are restricted."
        />
      )}

      {/* Article 36 Portability & Reset Controls */}
      <section className="rounded-2xl border border-[#1C2124]/12 bg-white p-5 shadow-xs space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#1C2124]/10 pb-3">
          <div>
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-[#0369A1]" aria-hidden="true" />
              <h2 className="font-editorial text-lg font-bold text-[#1C2124]">
                Article 36 Data Portability &amp; Sandbox Reset
              </h2>
            </div>
            <p className="text-xs text-[#4B5358] mt-0.5">
              Tender compliance: Article 36 retains full IP ownership and an exportable copy on exit with zero vendor lock-in.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            disabled={!canPortability}
            onClick={exportJsonBackup}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#1C2124] px-4 py-2 text-xs font-bold text-[#FFD357] hover:bg-[#2C3236] disabled:opacity-45 disabled:cursor-not-allowed"
          >
            <Download className="h-4 w-4" aria-hidden="true" />
            <span>Export Article 36 JSON Backup</span>
          </button>

          <input
            ref={fileInputRef}
            type="file"
            accept="application/json,.json"
            onChange={handleImportFile}
            className="sr-only"
          />
          <button
            type="button"
            disabled={!canPortability}
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[#1C2124]/20 bg-[#FAF8F4] px-4 py-2 text-xs font-bold text-[#1C2124] hover:bg-[#FFF6DC] disabled:opacity-45 disabled:cursor-not-allowed"
          >
            <Upload className="h-4 w-4" aria-hidden="true" />
            <span>Import JSON Snapshot</span>
          </button>

          <button
            type="button"
            disabled={!canReset}
            onClick={() => setResetDialogOpen(true)}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[#B91C1C]/30 bg-[#FEF2F2] px-4 py-2 text-xs font-bold text-[#B91C1C] hover:bg-[#FEE2E2] disabled:opacity-45 disabled:cursor-not-allowed"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            <span>Reset Demo Data</span>
          </button>
        </div>
      </section>

      {/* Searchable & Filterable Audit Log */}
      {canViewAudit && (
        <section className="rounded-2xl border border-[#1C2124]/12 bg-white p-5 shadow-xs space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#1C2124]/10 pb-3">
            <h2 className="font-editorial text-lg font-bold text-[#1C2124]">
              Audit Trail ({filteredAudit.length})
            </h2>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <div className="relative flex items-center">
              <Search className="pointer-events-none absolute start-3 h-4 w-4 text-[#4B5358]" aria-hidden="true" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search actor or summary..."
                aria-label="Search audit log"
                className="w-full min-h-[44px] rounded-xl border border-[#1C2124]/20 bg-[#FAF8F4] py-2 ps-9 pe-3 text-sm"
              />
            </div>

            <Select
              ariaLabel="Filter by actor role"
              value={roleFilter}
              onChange={setRoleFilter}
              options={[
                { value: "all", label: "All Roles" },
                { value: "admin", label: "Super Admin" },
                { value: "editor", label: "Editorial Lead" },
                { value: "researcher", label: "Monitor Researcher" },
                { value: "member", label: "Member Contributor" },
              ]}
            />

            <Select
              ariaLabel="Filter by entity type"
              value={entityFilter}
              onChange={setEntityFilter}
              options={[
                { value: "all", label: "All Entities" },
                { value: "country", label: "Countries" },
                { value: "monitor", label: "Monitor KPIs" },
                { value: "latest", label: "Latest News/Events" },
                { value: "social", label: "Social Posts" },
                { value: "publication", label: "Publications" },
                { value: "case_study", label: "Case Studies" },
                { value: "navigation", label: "Navigation Menus" },
                { value: "sections", label: "Site Sections" },
                { value: "member", label: "Members" },
                { value: "glossary", label: "Glossary" },
                { value: "signatory", label: "Signatories" },
              ]}
            />

            <Select
              ariaLabel="Filter by action"
              value={actionFilter}
              onChange={setActionFilter}
              options={[
                { value: "all", label: "All Actions" },
                { value: "create", label: "Create" },
                { value: "update", label: "Update" },
                { value: "publish", label: "Publish" },
                { value: "review", label: "Review" },
                { value: "schedule", label: "Schedule" },
                { value: "archive", label: "Archive" },
                { value: "delete", label: "Delete" },
                { value: "sync", label: "Sync" },
              ]}
            />
          </div>

          <div className="divide-y divide-[#1C2124]/8">
            {filteredAudit.length === 0 ? (
              <div className="py-8 text-center text-sm text-[#4B5358]">
                No audit entries match these filters.
              </div>
            ) : (
              filteredAudit.map((entry) => (
                <div
                  key={entry.id}
                  className="flex flex-wrap items-start justify-between gap-3 py-3 text-xs"
                >
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <RoleBadge role={entry.actorRole} />
                      <span className="rounded-md bg-[#FAF8F4] border border-[#1C2124]/12 px-2 py-0.5 font-mono text-[11px] font-bold text-[#0369A1]">
                        {entry.entityType} · {entry.action}
                      </span>
                      {entry.diff && (
                        <span className="rounded-md bg-[#FFF6DC] px-2 py-0.5 font-mono text-[11px] text-[#1C2124]">
                          {entry.diff}
                        </span>
                      )}
                    </div>
                    <div className="font-semibold text-sm text-[#1C2124]">
                      {entry.summary}
                    </div>
                  </div>
                  <div className="text-end text-[11px] text-[#4B5358]">
                    <div className="font-bold text-[#1C2124]">{entry.actorName}</div>
                    <bdi dir="ltr">{entry.actorEmail}</bdi>
                    <div className="tabular-nums mt-0.5">
                      {formatDateTime(entry.timestamp, locale)}
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </section>
      )}

      <ConfirmDialog
        open={resetDialogOpen}
        onClose={() => setResetDialogOpen(false)}
        onConfirm={resetDemoData}
        danger
        title="Reset Demo CMS Data"
        description="Restore all 193 UN states, 58 INEW members, navigation menus, Monitor KPIs, and publications back to verified defaults? Any unsaved local edits will be cleared."
        confirmLabel="Reset Demo Data"
      />
    </div>
  );
}
