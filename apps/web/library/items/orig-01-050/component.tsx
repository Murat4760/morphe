"use client";

import { useCallback, useId, useMemo, useState } from "react";
import "./open-roles-list.css";

export type OpenRole = {
  id: string;
  title: string;
  area: string;
  shift: string;
  hoursPerWeek: number;
  details: [string, string, string];
  email: string;
};

export type OpenRolesListProps = {
  roles: OpenRole[];
  openId: string | null;
  onToggleRole: (roleId: string) => void;
  title?: string;
};

export function useOpenRolesState(initialOpenId: string | null = null) {
  const [openId, setOpenId] = useState<string | null>(initialOpenId);
  const toggleRole = useCallback((roleId: string) => {
    setOpenId((current) => (current === roleId ? null : roleId));
  }, []);

  return useMemo(() => ({ openId, toggleRole }), [openId, toggleRole]);
}

export default function OpenRolesList({
  roles,
  openId,
  onToggleRole,
  title = "Open roles",
}: OpenRolesListProps) {
  const baseId = useId();

  return (
    <section className="roles" aria-label={title}>
      <div className="roles-card">
        {roles.map((role) => {
          const open = role.id === openId;
          const panelId = `${baseId}-${role.id}-panel`;
          const subject = encodeURIComponent(`Application: ${role.title}`);
          return (
            <article className="roles-row" data-open={open} key={role.id}>
              <button
                type="button"
                className="roles-trigger"
                aria-expanded={open}
                aria-controls={panelId}
                onClick={() => onToggleRole(role.id)}
              >
                <span className="roles-copy">
                  <span className="roles-title-line">
                    <strong>{role.title}</strong>
                    <span className="roles-area">{role.area}</span>
                  </span>
                  <span className="roles-meta">
                    {role.shift} · {role.hoursPerWeek} hr/week
                  </span>
                </span>
                <span className="roles-icon" aria-hidden="true" />
              </button>

              <div className="roles-panel" id={panelId} data-open={open} aria-hidden={!open}>
                <div className="roles-panel-inner">
                  <ul>
                    {role.details.map((line) => (
                      <li key={line}>{line}</li>
                    ))}
                  </ul>
                  <a
                    className="roles-apply"
                    href={`mailto:${role.email}?subject=${subject}`}
                    tabIndex={open ? 0 : -1}
                  >
                    Apply by email
                  </a>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
