import { useEffect, useState } from 'react';

import { MenuItem } from '../../components/ui/MenuItem.js';
import {
  CHARACTER_SITTING_OFFSET_PX,
  DELEGATE_PROMPTS,
  TOOL_OVERLAY_VERTICAL_OFFSET,
} from '../../constants.js';
import { transport } from '../../transport/index.js';
import type { OfficeState } from '../engine/officeState.js';
import { CharacterState, TILE_SIZE } from '../types.js';

interface AgentContextMenuProps {
  officeState: OfficeState;
  containerRef: React.RefObject<HTMLDivElement | null>;
  zoom: number;
  panRef: React.RefObject<{ x: number; y: number }>;
  agentStatuses: Record<number, string>;
  externalAgents: Record<number, boolean>;
  onFocusAgent: (id: number) => void;
  onCloseAgent: (id: number) => void;
  onTransfer: () => void;
}

export function AgentContextMenu({
  officeState,
  containerRef,
  zoom,
  panRef,
  agentStatuses,
  externalAgents,
  onFocusAgent,
  onCloseAgent,
  onTransfer,
}: AgentContextMenuProps) {
  const [, setTick] = useState(0);
  useEffect(() => {
    let rafId = 0;
    const tick = () => {
      setTick((n) => n + 1);
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, []);

  const selectedId = officeState.selectedAgentId;
  if (selectedId === null) return null;

  const ch = officeState.characters.get(selectedId);
  if (!ch || ch.isSubagent) return null;

  const el = containerRef.current;
  if (!el) return null;

  const rect = el.getBoundingClientRect();
  const dpr = window.devicePixelRatio || 1;
  const layout = officeState.getLayout();
  const mapW = layout.cols * TILE_SIZE * zoom;
  const mapH = layout.rows * TILE_SIZE * zoom;
  const deviceOffsetX = Math.floor((rect.width * dpr - mapW) / 2) + Math.round(panRef.current.x);
  const deviceOffsetY = Math.floor((rect.height * dpr - mapH) / 2) + Math.round(panRef.current.y);

  const sittingOffset = ch.state === CharacterState.TYPE ? CHARACTER_SITTING_OFFSET_PX : 0;
  const screenX = (deviceOffsetX + ch.x * zoom) / dpr;
  const screenY =
    (deviceOffsetY + (ch.y + sittingOffset - TOOL_OVERLAY_VERTICAL_OFFSET) * zoom) / dpr;

  const departments = layout.departments ?? [];
  const isExternal = externalAgents[selectedId] === true;
  const isPaused = agentStatuses[selectedId] === 'paused';

  const dismissMenu = () => {
    officeState.selectedAgentId = null;
    officeState.cameraFollowId = null;
  };

  const handleTransfer = (departmentId: string) => {
    if (officeState.transferToDepartment(selectedId, departmentId)) {
      onTransfer();
      dismissMenu();
    }
  };

  const handlePause = () => {
    transport.send({ type: 'pauseAgent', id: selectedId });
    dismissMenu();
  };

  const handleResume = () => {
    transport.send({ type: 'resumeAgent', id: selectedId });
    dismissMenu();
  };

  const handleDelegate = (prompt: string) => {
    transport.send({ type: 'delegateToAgent', id: selectedId, prompt });
    dismissMenu();
  };

  return (
    <div
      className="absolute flex flex-col -translate-x-1/2 pixel-panel border-2 border-border min-w-[140px]"
      style={{
        left: screenX,
        top: screenY + 36,
        zIndex: 43,
        pointerEvents: 'auto',
      }}
      onClick={(e) => e.stopPropagation()}
    >
      <MenuItem onClick={() => onFocusAgent(selectedId)}>Focus terminal</MenuItem>
      {!isExternal && (
        <>
          {isPaused ? (
            <MenuItem onClick={handleResume}>Resume</MenuItem>
          ) : (
            <MenuItem onClick={handlePause}>Pause</MenuItem>
          )}
          <div className="px-10 py-4 text-2xs text-text-muted border-t border-border">Delegate</div>
          {DELEGATE_PROMPTS.map((p) => (
            <MenuItem key={p.id} onClick={() => handleDelegate(p.prompt)}>
              {p.label}
            </MenuItem>
          ))}
        </>
      )}
      {departments.length > 0 && (
        <>
          <div className="px-10 py-4 text-2xs text-text-muted border-t border-border">
            Transfer to
          </div>
          {departments.map((d) => {
            const isCurrent = ch.departmentId === d.id;
            return (
              <MenuItem
                key={d.id}
                onClick={() => handleTransfer(d.id)}
                className={isCurrent ? 'opacity-50' : ''}
                right={
                  isCurrent ? <span className="text-2xs text-text-muted">here</span> : undefined
                }
              >
                {d.name}
              </MenuItem>
            );
          })}
        </>
      )}
      <div className="border-t border-border">
        <MenuItem
          onClick={() => onCloseAgent(selectedId)}
          className="text-[var(--color-status-permission)]"
        >
          Close agent
        </MenuItem>
      </div>
    </div>
  );
}
