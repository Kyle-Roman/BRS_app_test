import React from 'react';
import { Avatar, AvatarFallback, AvatarImage } from './ui/avatar';
import { Badge } from './ui/badge';
import { Calendar, MessageSquare, Paperclip } from 'lucide-react';
import { format } from 'date-fns';

const PRIORITY_COLORS = {
  high: 'bg-red-100 text-red-700 border-red-200',
  medium: 'bg-yellow-100 text-yellow-700 border-yellow-200',
  low: 'bg-green-100 text-green-700 border-green-200'
};

const TaskCard = ({ task, users, onClick, onDragStart }) => {
  const assignedUser = users.find(u => u.id === task.assignedTo);

  return (
    <div
      draggable
      onDragStart={(e) => onDragStart(e, task)}
      onClick={onClick}
      className="bg-white rounded-lg p-4 shadow-sm border border-gray-200 cursor-pointer hover:shadow-md transition-all duration-200 hover:border-purple-200 group"
    >
      {/* Priority Badge */}
      {task.priority && (
        <Badge className={`${PRIORITY_COLORS[task.priority]} mb-2 text-xs font-medium`}>
          {task.priority.toUpperCase()}
        </Badge>
      )}

      {/* Task Title */}
      <h4 className="font-semibold text-gray-800 mb-2 line-clamp-2 group-hover:text-purple-700 transition-colors">
        {task.title}
      </h4>

      {/* Task Description */}
      {task.description && (
        <p className="text-sm text-gray-600 mb-3 line-clamp-2">
          {task.description}
        </p>
      )}

      {/* Tags */}
      {task.tags && task.tags.length > 0 && (
        <div className="flex flex-wrap gap-1 mb-3">
          {task.tags.map((tag, idx) => (
            <span 
              key={idx} 
              className="text-xs px-2 py-1 bg-gray-100 text-gray-600 rounded-full"
            >
              {tag}
            </span>
          ))}
        </div>
      )}

      {/* Footer */}
      <div className="flex items-center justify-between mt-3 pt-3 border-t border-gray-100">
        {/* Due Date */}
        {task.dueDate && (
          <div className="flex items-center gap-1 text-xs text-gray-500">
            <Calendar className="w-3 h-3" />
            <span>{format(new Date(task.dueDate), 'MMM dd')}</span>
          </div>
        )}

        {/* Task Meta */}
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1 text-xs text-gray-500">
            <MessageSquare className="w-3 h-3" />
            <span>0</span>
          </div>
          <div className="flex items-center gap-1 text-xs text-gray-500">
            <Paperclip className="w-3 h-3" />
            <span>0</span>
          </div>
        </div>

        {/* Assigned User */}
        {assignedUser && (
          <Avatar className="w-6 h-6 border-2 border-white shadow-sm">
            <AvatarImage src={assignedUser.avatar} />
            <AvatarFallback className="text-xs">{assignedUser.name.charAt(0)}</AvatarFallback>
          </Avatar>
        )}
      </div>
    </div>
  );
};

export default TaskCard;