"use client";

import { DragDropContext, Droppable, Draggable } from "@hello-pangea/dnd";
import { Card } from "@/components/ui/Card";
import { MoveRight, Plus } from "lucide-react";
import { useAppStore } from "@/lib/store";

interface Task {
  id: string;
  content: string;
}

interface Column {
  id: string;
  title: string;
  taskIds: string[];
}

interface WorkflowData {
  tasks: Record<string, Task>;
  columns: Record<string, Column>;
  columnOrder: string[];
}

const initialData: WorkflowData = {
  tasks: {
    "task-1": { id: "task-1", content: "Collect papers on quantum biology" },
    "task-2": { id: "task-2", content: "Extract mutated DNA sequences" },
    "task-3": { id: "task-3", content: "Run tensor simulation on mutations" },
    "task-4": { id: "task-4", content: "Map proton transfer probabilities" },
  },
  columns: {
    "col-1": { id: "col-1", title: "Literature Review", taskIds: ["task-1"] },
    "col-2": { id: "col-2", title: "Hypothesis", taskIds: ["task-2"] },
    "col-3": { id: "col-3", title: "Experiment", taskIds: ["task-3"] },
    "col-4": { id: "col-4", title: "Analysis", taskIds: ["task-4"] },
  },
  columnOrder: ["col-1", "col-2", "col-3", "col-4"],
};

export function WorkflowPipeline() {
  const activeProject = useAppStore(state => state.projects.find(p => p._id === state.activeProjectId || p.id === state.activeProjectId));
  const addStage = useAppStore(state => state.addStage);
  const addTask = useAppStore(state => state.addTask);
  const updateWorkflow = useAppStore(state => state.updateWorkflow);
  const addNotification = useAppStore(state => state.addNotification);

  // Fallback to initialData if project workflow is empty (legacy or new project)
  const data = activeProject?.workflow || initialData;

  const onDragEnd = (result: any) => {
    const { destination, source, draggableId } = result;

    if (!destination) return;
    if (destination.droppableId === source.droppableId && destination.index === source.index) return;

    const startColumn = data.columns[source.droppableId];
    const finishColumn = data.columns[destination.droppableId];

    let newWorkflow = { ...data };

    // Moving within the same column
    if (startColumn === finishColumn) {
      const newTaskIds = Array.from(startColumn.taskIds);
      newTaskIds.splice(source.index, 1);
      newTaskIds.splice(destination.index, 0, draggableId);

      const newColumn = { ...startColumn, taskIds: newTaskIds };
      newWorkflow = {
        ...data,
        columns: { ...data.columns, [newColumn.id]: newColumn },
      };
    } else {
        // Moving between columns
        const startTaskIds = Array.from(startColumn.taskIds);
        startTaskIds.splice(source.index, 1);
        const newStart = { ...startColumn, taskIds: startTaskIds };

        const finishTaskIds = Array.from(finishColumn.taskIds);
        finishTaskIds.splice(destination.index, 0, draggableId);
        const newFinish = { ...finishColumn, taskIds: finishTaskIds };

        newWorkflow = {
          ...data,
          columns: {
            ...data.columns,
            [newStart.id]: newStart,
            [newFinish.id]: newFinish,
          },
        };
    }
    updateWorkflow(newWorkflow);
  };

  const handleAddStage = () => {
    const title = window.prompt("Enter stage name:");
    if (title) {
        addStage(title);
        addNotification(`New stage "${title}" added`, "success");
    }
  };

  const handleAddTask = (columnId: string) => {
    const content = window.prompt("Enter task description:");
    if (content) {
        addTask(columnId, content);
        addNotification("Task added to pipeline", "success");
    }
  };

  return (
    <Card glass className="p-6 h-[450px] border-cyan-500/10 flex flex-col">
      <div className="flex items-center justify-between mb-6 shrink-0">
          <h3 className="text-lg font-bold flex items-center gap-2">
             <MoveRight className="w-5 h-5 text-cyan-500" /> Research Workflow
          </h3>
          <button 
            onClick={handleAddStage}
            className="text-xs text-cyan-400 border border-cyan-500/30 px-3 py-1.5 rounded-lg hover:bg-cyan-500/10 flex items-center gap-1 transition-colors"
          >
              <Plus className="w-4 h-4" /> Add Stage
          </button>
      </div>

      <DragDropContext onDragEnd={onDragEnd}>
        <div className="flex gap-4 overflow-x-auto pb-4 hide-scrollbar select-none h-full flex-1">
          {data.columnOrder.map((columnId) => {
            const column = data.columns[columnId];
            if (!column) return null;
            const tasks = column.taskIds.map((taskId) => data.tasks[taskId]).filter(Boolean);

            return (
              <div key={column.id} className="min-w-[280px] w-[280px] bg-black/40 border border-white/5 rounded-xl p-4 flex flex-col h-[320px]">
                <h4 className="font-mono text-sm text-zinc-400 mb-4 pb-2 border-b border-white/10 uppercase tracking-widest shrink-0">{column.title}</h4>
                
                <Droppable droppableId={column.id}>
                  {(provided, snapshot) => (
                    <div
                      ref={provided.innerRef}
                      {...provided.droppableProps}
                      className={`flex-1 overflow-y-auto hide-scrollbar transition-colors ${snapshot.isDraggingOver ? 'bg-cyan-500/5 rounded-lg' : ''}`}
                    >
                      {tasks.map((task, index) => (
                        <Draggable key={task.id} draggableId={task.id} index={index}>
                          {(provided, snapshot) => (
                            <div
                              ref={provided.innerRef}
                              {...provided.draggableProps}
                              {...provided.dragHandleProps}
                              style={{...provided.draggableProps.style}}
                              className={`p-3 mb-3 bg-zinc-900 border ${snapshot.isDragging ? 'border-cyan-500 shadow-[0_0_15px_rgba(0,240,255,0.2)]' : 'border-white/10'} rounded-lg text-sm text-zinc-300 font-mono shadow-md hover:border-white/20 transition-colors cursor-grab active:cursor-grabbing`}
                            >
                              {task.content}
                            </div>
                          )}
                        </Draggable>
                      ))}
                      {provided.placeholder}
                    </div>
                  )}
                </Droppable>

                <button 
                    onClick={() => handleAddTask(column.id)}
                    className="w-full text-center py-2 mt-auto text-xs text-zinc-500 hover:text-white border border-dashed border-white/10 rounded-lg hover:bg-white/5 transition-colors shrink-0"
                >
                    + Add Task
                </button>
              </div>
            );
          })}
        </div>
      </DragDropContext>
    </Card>
  );
}
