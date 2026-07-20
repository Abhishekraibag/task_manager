import { useEffect } from 'react';
import toast from 'react-hot-toast';
import { useSocket } from '../context/SocketContext';

/**
 * Subscribes to real-time task events and invokes the provided callbacks.
 * Also shows toast notifications so users see live updates from teammates.
 */
export const useTaskSocket = ({ onCreated, onUpdated, onDeleted }) => {
  const { socket } = useSocket();

  useEffect(() => {
    if (!socket) return;

    const handleCreated = (task) => {
      onCreated?.(task);
      toast.success(`New task created: ${task.title}`, { icon: '✨' });
    };
    const handleUpdated = (task) => {
      onUpdated?.(task);
    };
    const handleDeleted = (payload) => {
      onDeleted?.(payload);
    };

    socket.on('task:created', handleCreated);
    socket.on('task:updated', handleUpdated);
    socket.on('task:deleted', handleDeleted);

    return () => {
      socket.off('task:created', handleCreated);
      socket.off('task:updated', handleUpdated);
      socket.off('task:deleted', handleDeleted);
    };
  }, [socket, onCreated, onUpdated, onDeleted]);
};
