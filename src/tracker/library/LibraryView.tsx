import { useState } from 'react'
import { useSuspenseQuery } from '@tanstack/react-query'
import { format } from 'date-fns/format'
import { formatDistanceToNow } from 'date-fns/formatDistanceToNow'
import {
  Archive,
  ArchiveRestore,
  CircleCheckBig,
  RotateCcw,
  Trash2,
  Trophy,
} from 'lucide-react'

import { useHydrated, ViewLoading } from '#/design-system'
import { Badge } from '#/design-system/ui/badge'
import { Button } from '#/design-system/ui/button'
import { ConfirmDelete } from '#/design-system/confirm-delete'
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from '#/design-system/ui/tabs'

import {
  boardQueryOptions,
  useDeleteProject,
  useDeleteTask,
  useSetProjectStatus,
  useUpdateTask,
} from '../queries'

import { ReachedGoalRow } from '#/goals/ReachedGoalRow'
import { goalsQueryOptions } from '#/goals/queries'

import { LIBRARY_TABS } from './library-search'

import type { ProjectWithTasks, Task } from '../types'
import type { LibraryTab } from './library-search'

function ProjectRow({
  project,
  variant,
}: {
  project: ProjectWithTasks
  variant: 'shelf' | 'done'
}) {
  const setStatus = useSetProjectStatus()
  const deleteProject = useDeleteProject()
  const [confirming, setConfirming] = useState(false)

  const doneCount = project.tasks.filter((t) => t.done).length
  const when = variant === 'shelf' ? project.shelvedAt : project.finishedAt

  return (
    <div
      data-proj={project.color}
      className="flex items-center gap-3 rounded-lg border bg-card px-4 py-3 shadow-sm"
    >
      <span className="size-2.5 shrink-0 rounded-full bg-proj" />
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-semibold">{project.name}</p>
        <p className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
          {doneCount}/{project.tasks.length} tasks
          {when
            ? ` · ${variant === 'shelf' ? 'shelved' : 'finished'} ${formatDistanceToNow(new Date(when), { addSuffix: true })}`
            : ''}
        </p>
      </div>
      {variant === 'shelf' ? (
        <>
          <Button
            variant="secondary"
            size="sm"
            className="gap-1.5"
            onClick={() =>
              setStatus.mutate({ id: project.id, status: 'active' })
            }
          >
            <RotateCcw className="size-3.5" /> Restore
          </Button>
          <Button
            variant="ghost"
            size="sm"
            className="gap-1.5"
            onClick={() => setStatus.mutate({ id: project.id, status: 'done' })}
          >
            <CircleCheckBig className="size-3.5" /> Finish
          </Button>
        </>
      ) : (
        <Button
          variant="ghost"
          size="sm"
          className="gap-1.5"
          onClick={() => setStatus.mutate({ id: project.id, status: 'active' })}
        >
          <RotateCcw className="size-3.5" /> Reopen
        </Button>
      )}
      <Button
        variant="ghost"
        size="icon"
        aria-label="Delete project"
        className="size-8 text-muted-foreground hover:text-destructive"
        onClick={() => setConfirming(true)}
      >
        <Trash2 className="size-4" />
      </Button>
      <ConfirmDelete
        label={`“${project.name}”`}
        open={confirming}
        onClose={() => setConfirming(false)}
        onConfirm={() => deleteProject.mutate({ id: project.id })}
      />
    </div>
  )
}

function ArchivedTaskRow({
  task,
  project,
}: {
  task: Task
  project: ProjectWithTasks
}) {
  const updateTask = useUpdateTask()
  const deleteTask = useDeleteTask()
  const [confirming, setConfirming] = useState(false)

  return (
    <div
      data-proj={project.color}
      className="flex items-center gap-3 rounded-md border bg-card px-3 py-2"
    >
      <span className="size-1.5 shrink-0 rounded-full bg-proj" />
      <p className="min-w-0 flex-1 truncate text-sm">{task.title}</p>
      <span className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
        {project.name}
      </span>
      <Button
        variant="ghost"
        size="icon"
        aria-label="Restore task"
        className="size-7 text-muted-foreground"
        onClick={() => updateTask.mutate({ id: task.id, archived: false })}
      >
        <ArchiveRestore className="size-3.5" />
      </Button>
      <Button
        variant="ghost"
        size="icon"
        aria-label="Delete task"
        className="size-7 text-muted-foreground hover:text-destructive"
        onClick={() => setConfirming(true)}
      >
        <Trash2 className="size-3.5" />
      </Button>
      <ConfirmDelete
        label="this task"
        open={confirming}
        onClose={() => setConfirming(false)}
        onConfirm={() => deleteTask.mutate({ id: task.id })}
      />
    </div>
  )
}

function EmptyState({
  icon: Icon,
  text,
}: {
  icon: typeof Archive
  text: string
}) {
  return (
    <div className="flex flex-col items-center gap-2 rounded-lg border border-dashed p-10 text-center">
      <Icon className="size-6 text-muted-foreground/50" />
      <p className="max-w-sm text-sm text-muted-foreground">{text}</p>
    </div>
  )
}

export function LibraryView({
  tab,
  onTab,
}: {
  tab: LibraryTab
  onTab: (tab: LibraryTab) => void
}) {
  const { data: board } = useSuspenseQuery(boardQueryOptions(null))
  const { data: goals } = useSuspenseQuery(goalsQueryOptions)
  const hydrated = useHydrated()
  if (!hydrated) return <ViewLoading label="Loading library…" />
  const reachedGoals = goals
    .filter((goal) => goal.reachedAt !== null)
    .sort((a, b) => (b.reachedAt ?? 0) - (a.reachedAt ?? 0))

  const shelved = board
    .filter((p) => p.status === 'shelved')
    .sort((a, b) => (b.shelvedAt ?? 0) - (a.shelvedAt ?? 0))
  const finished = board
    .filter((p) => p.status === 'done')
    .sort((a, b) => (b.finishedAt ?? 0) - (a.finishedAt ?? 0))

  const completedTasks: Array<{ task: Task; project: ProjectWithTasks }> = []
  const archivedTasks: Array<{ task: Task; project: ProjectWithTasks }> = []
  for (const project of board) {
    for (const task of project.tasks) {
      if (task.archived) {
        archivedTasks.push({ task, project })
      } else if (task.done) {
        completedTasks.push({ task, project })
      }
    }
  }
  completedTasks.sort((a, b) => (b.task.doneAt ?? 0) - (a.task.doneAt ?? 0))

  const byMonth = new Map<string, typeof completedTasks>()
  for (const item of completedTasks) {
    const key = item.task.doneAt
      ? format(new Date(item.task.doneAt), 'MMMM yyyy')
      : 'Sometime'
    const bucket = byMonth.get(key)
    if (bucket) bucket.push(item)
    else byMonth.set(key, [item])
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="flex shrink-0 items-baseline gap-3 border-b px-4 py-2.5">
        <h1 className="text-lg font-bold tracking-tight">Library</h1>
        <span className="os-label">out of sight, not out of reach</span>
      </div>

      <div className="board-scroll min-h-0 flex-1 overflow-y-auto">
        <div className="mx-auto w-full max-w-2xl p-4 pb-24">
          <Tabs
            value={tab}
            onValueChange={(next) => {
              const chosen = LIBRARY_TABS.find((known) => known === next)
              if (chosen) onTab(chosen)
            }}
          >
            <TabsList className="mb-4">
              <TabsTrigger value="shelf" className="gap-1.5">
                <Archive className="size-3.5" /> Shelf
                {shelved.length > 0 ? (
                  <Badge variant="secondary">{shelved.length}</Badge>
                ) : null}
              </TabsTrigger>
              <TabsTrigger value="done" className="gap-1.5">
                <Trophy className="size-3.5" /> Accomplished
              </TabsTrigger>
              <TabsTrigger value="archive" className="gap-1.5">
                <ArchiveRestore className="size-3.5" /> Archived tasks
              </TabsTrigger>
            </TabsList>

            <TabsContent value="shelf" className="flex flex-col gap-2">
              {shelved.length === 0 ? (
                <EmptyState
                  icon={Archive}
                  text="Nothing on the shelf. Shelving a project takes it off your board — and out of your head — until you want it back."
                />
              ) : (
                shelved.map((p) => (
                  <ProjectRow key={p.id} project={p} variant="shelf" />
                ))
              )}
            </TabsContent>

            <TabsContent value="done" className="flex flex-col gap-6">
              {reachedGoals.length > 0 ? (
                <div>
                  <h2 className="os-label mb-2">
                    Reached goals · {reachedGoals.length}
                  </h2>
                  <div className="flex flex-col gap-2">
                    {reachedGoals.map((goal) => (
                      <ReachedGoalRow key={goal.id} goal={goal} />
                    ))}
                  </div>
                </div>
              ) : null}
              <div>
                <h2 className="os-label mb-2">Finished projects</h2>
                {finished.length === 0 ? (
                  <EmptyState
                    icon={Trophy}
                    text="No finished projects yet. They'll line up here when you call them done."
                  />
                ) : (
                  <div className="flex flex-col gap-2">
                    {finished.map((p) => (
                      <ProjectRow key={p.id} project={p} variant="done" />
                    ))}
                  </div>
                )}
              </div>
              {completedTasks.length > 0 ? (
                <div>
                  <h2 className="os-label mb-2">
                    Completed tasks · {completedTasks.length}
                  </h2>
                  <div className="flex flex-col gap-4">
                    {[...byMonth.entries()].map(([month, items]) => (
                      <section key={month}>
                        <h3 className="mb-1.5 font-mono text-[10px] uppercase tracking-widest text-muted-foreground/70">
                          {month}
                        </h3>
                        <div className="flex flex-col gap-1">
                          {items.map(({ task, project }) => (
                            <div
                              key={task.id}
                              data-proj={project.color}
                              className="flex items-center gap-2.5 rounded-md px-2 py-1"
                            >
                              <CircleCheckBig className="size-3.5 shrink-0 text-proj" />
                              <p className="min-w-0 flex-1 truncate text-sm text-muted-foreground">
                                {task.title}
                              </p>
                              <span className="font-mono text-[10px] text-muted-foreground/70">
                                {task.doneAt
                                  ? format(new Date(task.doneAt), 'd MMM')
                                  : ''}
                              </span>
                            </div>
                          ))}
                        </div>
                      </section>
                    ))}
                  </div>
                </div>
              ) : null}
            </TabsContent>

            <TabsContent value="archive" className="flex flex-col gap-1.5">
              {archivedTasks.length === 0 ? (
                <EmptyState
                  icon={ArchiveRestore}
                  text="No archived tasks. Archive hides a task from its project without losing it."
                />
              ) : (
                archivedTasks.map(({ task, project }) => (
                  <ArchivedTaskRow
                    key={task.id}
                    task={task}
                    project={project}
                  />
                ))
              )}
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  )
}
