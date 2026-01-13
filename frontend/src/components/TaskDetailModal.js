import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { Dialog, DialogContent, DialogHeader } from './ui/dialog';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Textarea } from './ui/textarea';
import { Label } from './ui/label';
import { Avatar, AvatarFallback, AvatarImage } from './ui/avatar';
import { Badge } from './ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Calendar } from './ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from './ui/popover';
import { ScrollArea } from './ui/scroll-area';
import { Separator } from './ui/separator';
import { 
  X, 
  Calendar as CalendarIcon, 
  User, 
  Flag, 
  Trash2, 
  MessageSquare,
  Send,
  Tag
} from 'lucide-react';
import { format } from 'date-fns';
import { STORAGE_KEYS } from '../mock/mockData';

const PRIORITY_OPTIONS = [
  { value: 'low', label: 'Low', color: 'bg-green-100 text-green-700' },
  { value: 'medium', label: 'Medium', color: 'bg-yellow-100 text-yellow-700' },
  { value: 'high', label: 'High', color: 'bg-red-100 text-red-700' }
];

const STATUS_OPTIONS = [
  { value: 'todo', label: 'To Do' },
  { value: 'in-progress', label: 'In Progress' },
  { value: 'review', label: 'Review' },
  { value: 'done', label: 'Done' }
];

const TaskDetailModal = ({ task, users, onClose, onUpdate, onDelete }) => {
  const { currentUser, isAdmin } = useAuth();
  const [editedTask, setEditedTask] = useState(task);
  const [comments, setComments] = useState([]);
  const [newComment, setNewComment] = useState('');
  const [showCalendar, setShowCalendar] = useState(false);

  useEffect(() => {
    loadComments();
  }, [task.id]);

  const loadComments = () => {
    const allComments = JSON.parse(localStorage.getItem(STORAGE_KEYS.COMMENTS) || '[]');
    const taskComments = allComments.filter(c => c.taskId === task.id);
    setComments(taskComments);
  };

  const handleUpdate = () => {
    onUpdate(editedTask);
  };

  const handleAddComment = () => {
    if (!newComment.trim()) return;

    const comment = {
      id: `comment${Date.now()}`,
      taskId: task.id,
      userId: currentUser.id,
      content: newComment,
      createdAt: new Date().toISOString()
    };

    const allComments = JSON.parse(localStorage.getItem(STORAGE_KEYS.COMMENTS) || '[]');
    allComments.push(comment);
    localStorage.setItem(STORAGE_KEYS.COMMENTS, JSON.stringify(allComments));
    
    setComments([...comments, comment]);
    setNewComment('');
  };

  const handleDelete = () => {
    if (window.confirm('Are you sure you want to delete this task?')) {
      onDelete(task.id);
    }
  };

  const canEdit = isAdmin() || task.createdBy === currentUser.id || task.assignedTo === currentUser.id;
  const assignedUser = users.find(u => u.id === editedTask.assignedTo);

  return (
    <Dialog open={true} onOpenChange={onClose}>
      <DialogContent className="max-w-3xl max-h-[90vh] p-0">
        <div className="flex flex-col h-full">
          {/* Header */}
          <DialogHeader className="p-6 pb-4">
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <Input
                  value={editedTask.title}
                  onChange={(e) => setEditedTask({ ...editedTask, title: e.target.value })}
                  onBlur={handleUpdate}
                  disabled={!canEdit}
                  className="text-xl font-semibold border-none px-0 focus-visible:ring-0 focus-visible:ring-offset-0"
                />
              </div>
              <Button variant="ghost" size="icon" onClick={onClose}>
                <X className="w-4 h-4" />
              </Button>
            </div>
          </DialogHeader>

          <ScrollArea className="flex-1">
            <div className="p-6 pt-0 space-y-6">
              {/* Task Info Grid */}
              <div className="grid grid-cols-2 gap-4">
                {/* Assigned To */}
                <div className="space-y-2">
                  <Label className="flex items-center gap-2 text-sm text-gray-600">
                    <User className="w-4 h-4" />
                    Assigned To
                  </Label>
                  <Select
                    value={editedTask.assignedTo}
                    onValueChange={(value) => {
                      setEditedTask({ ...editedTask, assignedTo: value });
                      handleUpdate();
                    }}
                    disabled={!canEdit}
                  >
                    <SelectTrigger>
                      <SelectValue>
                        {assignedUser && (
                          <div className="flex items-center gap-2">
                            <Avatar className="w-5 h-5">
                              <AvatarImage src={assignedUser.avatar} />
                              <AvatarFallback className="text-xs">{assignedUser.name.charAt(0)}</AvatarFallback>
                            </Avatar>
                            <span>{assignedUser.name}</span>
                          </div>
                        )}
                      </SelectValue>
                    </SelectTrigger>
                    <SelectContent>
                      {users.map((user) => (
                        <SelectItem key={user.id} value={user.id}>
                          <div className="flex items-center gap-2">
                            <Avatar className="w-5 h-5">
                              <AvatarImage src={user.avatar} />
                              <AvatarFallback className="text-xs">{user.name.charAt(0)}</AvatarFallback>
                            </Avatar>
                            <span>{user.name}</span>
                          </div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {/* Due Date */}
                <div className="space-y-2">
                  <Label className="flex items-center gap-2 text-sm text-gray-600">
                    <CalendarIcon className="w-4 h-4" />
                    Due Date
                  </Label>
                  <Popover open={showCalendar} onOpenChange={setShowCalendar}>
                    <PopoverTrigger asChild>
                      <Button variant="outline" className="w-full justify-start" disabled={!canEdit}>
                        <CalendarIcon className="mr-2 h-4 w-4" />
                        {editedTask.dueDate ? format(new Date(editedTask.dueDate), 'PPP') : 'Pick a date'}
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0">
                      <Calendar
                        mode="single"
                        selected={editedTask.dueDate ? new Date(editedTask.dueDate) : undefined}
                        onSelect={(date) => {
                          setEditedTask({ ...editedTask, dueDate: date?.toISOString() });
                          setShowCalendar(false);
                          handleUpdate();
                        }}
                        initialFocus
                      />
                    </PopoverContent>
                  </Popover>
                </div>

                {/* Priority */}
                <div className="space-y-2">
                  <Label className="flex items-center gap-2 text-sm text-gray-600">
                    <Flag className="w-4 h-4" />
                    Priority
                  </Label>
                  <Select
                    value={editedTask.priority}
                    onValueChange={(value) => {
                      setEditedTask({ ...editedTask, priority: value });
                      handleUpdate();
                    }}
                    disabled={!canEdit}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {PRIORITY_OPTIONS.map((priority) => (
                        <SelectItem key={priority.value} value={priority.value}>
                          <Badge className={priority.color}>{priority.label}</Badge>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {/* Status */}
                <div className="space-y-2">
                  <Label className="flex items-center gap-2 text-sm text-gray-600">
                    <Tag className="w-4 h-4" />
                    Status
                  </Label>
                  <Select
                    value={editedTask.status}
                    onValueChange={(value) => {
                      setEditedTask({ ...editedTask, status: value });
                      handleUpdate();
                    }}
                    disabled={!canEdit}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {STATUS_OPTIONS.map((status) => (
                        <SelectItem key={status.value} value={status.value}>
                          {status.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {/* Description */}
              <div className="space-y-2">
                <Label className="text-sm text-gray-600">Description</Label>
                <Textarea
                  value={editedTask.description || ''}
                  onChange={(e) => setEditedTask({ ...editedTask, description: e.target.value })}
                  onBlur={handleUpdate}
                  disabled={!canEdit}
                  placeholder="Add a description..."
                  className="min-h-[100px] resize-none"
                />
              </div>

              <Separator />

              {/* Comments Section */}
              <div className="space-y-4">
                <div className="flex items-center gap-2">
                  <MessageSquare className="w-4 h-4 text-gray-600" />
                  <h3 className="font-semibold text-gray-700">Comments</h3>
                  <span className="text-sm text-gray-500">({comments.length})</span>
                </div>

                {/* Comment List */}
                <div className="space-y-3">
                  {comments.map((comment) => {
                    const commentUser = users.find(u => u.id === comment.userId);
                    return (
                      <div key={comment.id} className="flex gap-3">
                        <Avatar className="w-8 h-8">
                          <AvatarImage src={commentUser?.avatar} />
                          <AvatarFallback className="text-xs">{commentUser?.name?.charAt(0)}</AvatarFallback>
                        </Avatar>
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <span className="text-sm font-medium text-gray-700">{commentUser?.name}</span>
                            <span className="text-xs text-gray-500">
                              {format(new Date(comment.createdAt), 'MMM dd, yyyy HH:mm')}
                            </span>
                          </div>
                          <p className="text-sm text-gray-600">{comment.content}</p>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Add Comment */}
                <div className="flex gap-2">
                  <Avatar className="w-8 h-8">
                    <AvatarImage src={currentUser?.avatar} />
                    <AvatarFallback className="text-xs">{currentUser?.name?.charAt(0)}</AvatarFallback>
                  </Avatar>
                  <div className="flex-1 flex gap-2">
                    <Input
                      value={newComment}
                      onChange={(e) => setNewComment(e.target.value)}
                      placeholder="Add a comment..."
                      onKeyPress={(e) => e.key === 'Enter' && handleAddComment()}
                    />
                    <Button onClick={handleAddComment} size="icon" disabled={!newComment.trim()}>
                      <Send className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          </ScrollArea>

          {/* Footer */}
          {(isAdmin() || task.createdBy === currentUser.id) && (
            <div className="p-6 pt-4 border-t border-gray-200">
              <Button variant="destructive" onClick={handleDelete} className="w-full">
                <Trash2 className="w-4 h-4 mr-2" />
                Delete Task
              </Button>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default TaskDetailModal;