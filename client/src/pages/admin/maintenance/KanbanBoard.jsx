import React, { useState, useEffect } from 'react';
import { DragDropContext, Droppable, Draggable } from '@hello-pangea/dnd';
import api from '../../../api/axios';
import { toast } from 'react-hot-toast';
import { Card, CardContent } from '../../../components/ui/card';
import { Clock, Tool, Wrench, CheckCircle2 } from 'lucide-react';
import { format } from 'date-fns';
import PageHeader from '../../../components/ui/PageHeader';

const KanbanBoard = () => {
  const [workOrders, setWorkOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  const columns = {
    WORK_ORDER_CREATED: { title: 'To Do (Created)', color: 'border-l-blue-500' },
    TECHNICIAN_ASSIGNED: { title: 'Assigned', color: 'border-l-indigo-500' },
    IN_PROGRESS: { title: 'In Progress', color: 'border-l-amber-500' },
    WAITING_PARTS: { title: 'Waiting Parts', color: 'border-l-orange-500' },
    QUALITY_CHECK: { title: 'Quality Check', color: 'border-l-purple-500' },
    COMPLETED: { title: 'Completed', color: 'border-l-green-500' }
  };

  const fetchWorkOrders = async () => {
    try {
      const res = await api.get('/maintenance/work-orders?limit=100');
      // Filter out CLOSED/CANCELLED from board
      const active = res.data.data.data.filter(wo => wo.status !== 'CLOSED' && wo.status !== 'CANCELLED');
      setWorkOrders(active);
    } catch (err) {
      toast.error('Failed to load board');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchWorkOrders();
  }, []);

  const onDragEnd = async (result) => {
    const { destination, source, draggableId } = result;

    if (!destination) return;
    if (destination.droppableId === source.droppableId) return;

    // Determine transition name based on destination
    let transition = '';
    const dest = destination.droppableId;
    if (dest === 'IN_PROGRESS') transition = 'START_WORK';
    else if (dest === 'WAITING_PARTS') transition = 'WAIT_PARTS';
    else if (dest === 'QUALITY_CHECK') transition = 'QUALITY_CHECK';
    else if (dest === 'COMPLETED') transition = 'COMPLETE';

    if (!transition) {
      toast.error('Invalid movement via drag and drop');
      return;
    }

    // Optimistic UI Update
    const newWorkOrders = [...workOrders];
    const woIndex = newWorkOrders.findIndex(wo => wo._id === draggableId);
    if (woIndex > -1) {
      newWorkOrders[woIndex].status = dest;
      setWorkOrders(newWorkOrders);
    }

    try {
      await api.put(`/maintenance/work-orders/${draggableId}/status`, { transition });
      toast.success('Work Order updated');
    } catch (err) {
      toast.error('Failed to move work order: ' + (err.response?.data?.message || err.message));
      fetchWorkOrders(); // Revert
    }
  };

  const getListStyle = (isDraggingOver) => ({
    background: isDraggingOver ? 'var(--color-surface-hover)' : 'transparent',
    padding: '8px',
    borderRadius: '8px',
    minHeight: '400px',
  });

  return (
    <div className="space-y-6 h-full flex flex-col">
      <PageHeader title="Maintenance Kanban" description="Drag and drop work orders to track progress" />
      
      <div className="flex-1 overflow-x-auto pb-4">
        {loading ? (
          <div className="flex gap-6 min-w-max h-full">
            {[1,2,3,4].map(i => <div key={i} className="w-80 h-96 bg-gray-100 dark:bg-gray-800 animate-pulse rounded-xl"></div>)}
          </div>
        ) : (
          <DragDropContext onDragEnd={onDragEnd}>
            <div className="flex gap-6 min-w-max items-start h-full">
              {Object.entries(columns).map(([colId, colDef]) => (
                <div key={colId} className="w-80 bg-gray-50 dark:bg-[#1a1f2e] rounded-xl flex flex-col">
                  <div className={`p-4 border-b border-gray-200 dark:border-gray-800 border-l-4 ${colDef.color} rounded-tl-xl`}>
                    <h3 className="font-semibold text-gray-900 dark:text-gray-100 flex justify-between items-center">
                      {colDef.title}
                      <span className="bg-gray-200 dark:bg-gray-800 text-xs px-2 py-1 rounded-full text-gray-600 dark:text-gray-400">
                        {workOrders.filter(w => w.status === colId).length}
                      </span>
                    </h3>
                  </div>
                  
                  <Droppable droppableId={colId}>
                    {(provided, snapshot) => (
                      <div
                        ref={provided.innerRef}
                        style={getListStyle(snapshot.isDraggingOver)}
                        {...provided.droppableProps}
                        className="flex-1 flex flex-col gap-3 p-3 overflow-y-auto"
                      >
                        {workOrders.filter(w => w.status === colId).map((wo, index) => (
                          <Draggable key={wo._id} draggableId={wo._id} index={index}>
                            {(provided, snapshot) => (
                              <Card
                                ref={provided.innerRef}
                                {...provided.draggableProps}
                                {...provided.dragHandleProps}
                                className={`shadow-sm border-gray-200 dark:border-gray-700 hover:border-blue-500 transition-colors ${snapshot.isDragging ? 'opacity-90 shadow-xl' : ''}`}
                              >
                                <CardContent className="p-4 space-y-3">
                                  <div className="flex justify-between items-start">
                                    <span className="text-xs font-bold text-blue-600 dark:text-blue-400">{wo.workOrderNumber}</span>
                                  </div>
                                  <h4 className="text-sm font-medium text-gray-900 dark:text-gray-100 line-clamp-2">
                                    {wo.maintenanceRequest?.issueTitle || 'Unknown Issue'}
                                  </h4>
                                  <div className="flex items-center gap-2 text-xs text-gray-500">
                                    <Clock className="w-3 h-3" />
                                    {format(new Date(wo.createdAt), 'MMM d, yyyy')}
                                  </div>
                                  {wo.assignedTechnician && (
                                    <div className="mt-2 pt-2 border-t border-gray-100 dark:border-gray-800 flex items-center gap-2">
                                      <div className="w-6 h-6 rounded-full bg-blue-100 dark:bg-blue-900 flex items-center justify-center text-xs font-bold text-blue-600 dark:text-blue-400">
                                        {wo.assignedTechnician.employeeReference.substring(0,2)}
                                      </div>
                                      <span className="text-xs text-gray-600 dark:text-gray-400 truncate">Tech Assigned</span>
                                    </div>
                                  )}
                                </CardContent>
                              </Card>
                            )}
                          </Draggable>
                        ))}
                        {provided.placeholder}
                      </div>
                    )}
                  </Droppable>
                </div>
              ))}
            </div>
          </DragDropContext>
        )}
      </div>
    </div>
  );
};

export default KanbanBoard;
