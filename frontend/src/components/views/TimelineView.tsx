import React, { useState } from 'react';
import {
  Calendar as CalendarIcon,
  ChevronLeft,
  ChevronRight,
  Flag
} from 'lucide-react';
import { useTenant } from '../../context/TenantContext';
import { formatDate, getStatusBadgeColor } from '../../utils/helpers';
import { Task } from '../../types';

interface TimelineViewProps {
  onSelectTask: (task: Task) => void;
}

export const TimelineView: React.FC<TimelineViewProps> = ({ onSelectTask }) => {
  const { projects, tasks, sprints } = useTenant();

  const [currentMonth] = useState('March 2025');

  return (
    <div className="space-y-4 animate-in fade-in">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white dark:bg-zinc-900 p-4 rounded-xl border border-zinc-200 dark:border-zinc-800 shadow-2xs">
        <div>
          <h2 className="text-base font-bold text-zinc-900 dark:text-zinc-100 flex items-center gap-2">
            <CalendarIcon className="w-4 h-4 text-indigo-500" />
            Roadmap & Gantt Timeline
          </h2>
          <p className="text-xs text-zinc-400 mt-0.5">
            Visualize project milestones, sprint iterations, and scheduled task deliveries
          </p>
        </div>

        <div className="flex items-center space-x-1.5">
          <button className="p-1.5 bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 rounded-lg text-zinc-600 dark:text-zinc-300">
            <ChevronLeft className="w-3.5 h-3.5" />
          </button>
          <span className="text-xs font-mono font-medium px-2.5 py-1 bg-zinc-100 dark:bg-zinc-800 rounded-lg text-zinc-800 dark:text-zinc-200">
            {currentMonth}
          </span>
          <button className="p-1.5 bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 rounded-lg text-zinc-600 dark:text-zinc-300">
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Sprints & Milestones */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        {sprints.map((sprint) => (
          <div
            key={sprint.id}
            className="p-3.5 bg-white dark:bg-zinc-900 rounded-xl border border-zinc-200 dark:border-zinc-800 shadow-2xs flex items-start space-x-2.5"
          >
            <div className="p-2 bg-zinc-100 dark:bg-zinc-800 text-indigo-500 rounded-lg">
              <Flag className="w-4 h-4" />
            </div>
            <div className="flex-1 truncate">
              <div className="flex items-center justify-between">
                <span className="text-[9px] font-mono font-semibold uppercase text-indigo-600 dark:text-indigo-400">
                  {sprint.status} SPRINT
                </span>
                <span className="text-[10px] font-mono text-zinc-400">Vel: {sprint.velocity} pts</span>
              </div>
              <h4 className="text-xs font-semibold text-zinc-900 dark:text-zinc-100 truncate mt-0.5">
                {sprint.name}
              </h4>
              <p className="text-[11px] text-zinc-400 mt-0.5 line-clamp-1">{sprint.goal}</p>
              <div className="mt-1.5 text-[10px] text-zinc-400 font-mono">
                {formatDate(sprint.startDate)} – {formatDate(sprint.endDate)}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Gantt Timeline Container */}
      <div className="bg-white dark:bg-zinc-900 rounded-xl border border-zinc-200 dark:border-zinc-800 shadow-2xs overflow-hidden">
        {/* Timeline Header */}
        <div className="p-3.5 border-b border-zinc-200 dark:border-zinc-800 flex items-center justify-between">
          <span className="text-[10px] font-semibold uppercase tracking-wider text-zinc-400 font-mono">Project / Work Item</span>
          <div className="flex items-center gap-3 text-[10px] text-zinc-400 font-mono">
            <span className="flex items-center gap-1"><span className="w-2 h-2 rounded bg-indigo-500 inline-block" /> In Progress</span>
            <span className="flex items-center gap-1"><span className="w-2 h-2 rounded bg-emerald-500 inline-block" /> Done</span>
            <span className="flex items-center gap-1"><span className="w-2 h-2 rounded bg-amber-500 inline-block" /> To Do</span>
          </div>
        </div>

        {/* Timeline Rows */}
        <div className="divide-y divide-zinc-100 dark:divide-zinc-800/80 p-3.5 space-y-3">
          {projects.map((project) => {
            const projectTasks = tasks.filter(t => t.projectId === project.id);

            return (
              <div key={project.id} className="pt-1.5">
                {/* Project Header */}
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center space-x-2">
                    <span
                      className="px-1.5 py-0.2 text-[10px] font-mono font-bold rounded"
                      style={{ backgroundColor: `${project.color}15`, color: project.color }}
                    >
                      {project.key}
                    </span>
                    <h3 className="text-xs font-semibold text-zinc-800 dark:text-zinc-200">
                      {project.name}
                    </h3>
                  </div>
                  <span className="text-[11px] text-zinc-400 font-mono">
                    Due: {formatDate(project.dueDate)}
                  </span>
                </div>

                {/* Tasks Timeline Bars */}
                <div className="space-y-1.5 pl-3 border-l border-zinc-200 dark:border-zinc-800">
                  {projectTasks.map((task, idx) => {
                    const sStyle = getStatusBadgeColor(task.status);
                    const leftOffset = (idx * 14) % 38;
                    const widthSpan = 35 + ((idx * 10) % 35);

                    return (
                      <div
                        key={task.id}
                        onClick={() => onSelectTask(task)}
                        className="group flex items-center justify-between py-1 px-2.5 rounded-lg hover:bg-zinc-50 dark:hover:bg-zinc-800/60 cursor-pointer transition-colors"
                      >
                        <div className="w-48 sm:w-60 truncate">
                          <p className="text-xs font-medium text-zinc-700 dark:text-zinc-300 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 truncate">
                            {task.title}
                          </p>
                          <p className="text-[10px] text-zinc-400 font-mono">{task.estimatedHours}h est. • {task.priority}</p>
                        </div>

                        {/* Visual Gantt Bar */}
                        <div className="flex-1 mx-3 h-4 bg-zinc-100 dark:bg-zinc-800 rounded relative overflow-hidden hidden sm:block">
                          <div
                            className={`h-full rounded flex items-center px-1.5 text-[8px] font-mono font-bold text-white transition-all ${
                              task.status === 'DONE'
                                ? 'bg-emerald-500'
                                : task.status === 'IN_REVIEW'
                                ? 'bg-indigo-400'
                                : task.status === 'IN_PROGRESS'
                                ? 'bg-indigo-600'
                                : 'bg-amber-500'
                            }`}
                            style={{
                              marginLeft: `${leftOffset}%`,
                              width: `${widthSpan}%`
                            }}
                          >
                            <span className="truncate">{task.status}</span>
                          </div>
                        </div>

                        <span className={`text-[9px] px-1.5 py-0.2 rounded font-mono font-medium flex-shrink-0 ${sStyle.bg}`}>
                          {sStyle.text}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
