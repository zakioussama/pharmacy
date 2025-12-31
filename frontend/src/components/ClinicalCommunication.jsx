import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supportAPI, officeAPI } from '@/services/api';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { Select } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogClose } from '@/components/ui/dialog';
import useAuthStore, { ROLES } from '@/store/authStore';
import { CheckCircle, Clock } from 'lucide-react';

const ClinicalCommunication = () => {
  const { role } = useAuthStore();
  const queryClient = useQueryClient();
  const [createTicketOpen, setCreateTicketOpen] = useState(false);
  const [selectedTicket, setSelectedTicket] = useState(null);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    priority: 'medium',
    assigneeId: '',
  });

  const { data: tickets, isLoading } = useQuery({
    queryKey: ['support-tickets'],
    queryFn: () => supportAPI.getAllTickets({ role }),
    refetchInterval: 30000, // Refetch every 30 seconds
  });

  const createTicketMutation = useMutation({
    mutationFn: (data) => supportAPI.createTicket(data),
    onSuccess: async (data) => {
      await officeAPI.logAction('TICKET_CREATED', {
        ticketId: data.id,
        title: data.title,
      });
      queryClient.invalidateQueries(['support-tickets']);
      setCreateTicketOpen(false);
      setFormData({ title: '', description: '', priority: 'medium', assigneeId: '' });
    },
  });

  const assignTicketMutation = useMutation({
    mutationFn: ({ ticketId, assigneeId }) => supportAPI.assignTicket(ticketId, assigneeId),
    onSuccess: async (data) => {
      await officeAPI.logAction('TICKET_ASSIGNED', {
        ticketId: data.id,
        assigneeId: data.assigneeId,
      });
      queryClient.invalidateQueries(['support-tickets']);
    },
  });

  const resolveTicketMutation = useMutation({
    mutationFn: (ticketId) => supportAPI.resolveTicket(ticketId),
    onSuccess: async (data) => {
      await officeAPI.logAction('TICKET_RESOLVED', {
        ticketId: data.id,
      });
      queryClient.invalidateQueries(['support-tickets']);
      setSelectedTicket(null);
    },
  });

  const handleCreateTicket = () => {
    createTicketMutation.mutate(formData);
  };

  const handleAssignTicket = (ticketId) => {
    // Assign to pharmacy role (Pharmacist)
    assignTicketMutation.mutate({ ticketId, assigneeId: 'pharmacy' });
  };

  const handleResolveTicket = (ticketId) => {
    resolveTicketMutation.mutate(ticketId);
  };

  const openTickets = tickets?.filter(t => t.status !== 'resolved') || [];
  const resolvedTickets = tickets?.filter(t => t.status === 'resolved') || [];

  return (
    <div className="w-full max-w-md h-full border-r border-border bg-card">
      <div className="p-4 border-b border-border">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold">Clinical Communication</h2>
          {role === ROLES.DOCTOR && (
            <Button size="sm" onClick={() => setCreateTicketOpen(true)}>
              New Ticket
            </Button>
          )}
        </div>
      </div>

      <div className="p-4 space-y-4 overflow-y-auto h-[calc(100vh-120px)]">
        {/* Open Tickets */}
        <div>
          <h3 className="text-sm font-medium mb-2 flex items-center gap-2">
            <Clock className="h-4 w-4" />
            Open Tickets ({openTickets.length})
          </h3>
          <div className="space-y-2">
            {openTickets.map((ticket) => (
              <Card
                key={ticket.id}
                className="cursor-pointer hover:bg-accent transition-colors"
                onClick={() => setSelectedTicket(ticket)}
              >
                <CardContent className="p-3">
                  <div className="flex items-center justify-between mb-2">
                    <p className="font-medium text-sm">{ticket.title}</p>
                    <Badge
                      variant={
                        ticket.priority === 'urgent'
                          ? 'destructive'
                          : ticket.priority === 'high'
                          ? 'default'
                          : 'secondary'
                      }
                      className="text-xs"
                    >
                      {ticket.priority}
                    </Badge>
                  </div>
                  <p className="text-xs text-muted-foreground line-clamp-2">
                    {ticket.description}
                  </p>
                  <div className="flex items-center justify-between mt-2 text-xs text-muted-foreground">
                    <span>#{ticket.id}</span>
                    <span>{new Date(ticket.createdAt).toLocaleDateString()}</span>
                  </div>
                  {ticket.assigneeId && role === ROLES.DOCTOR && (
                    <Button
                      size="sm"
                      variant="outline"
                      className="w-full mt-2"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleAssignTicket(ticket.id);
                      }}
                    >
                      Assign to Pharmacy
                    </Button>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        {/* Resolved Tickets */}
        {resolvedTickets.length > 0 && (
          <div>
            <h3 className="text-sm font-medium mb-2 flex items-center gap-2">
              <CheckCircle className="h-4 w-4" />
              Resolved ({resolvedTickets.length})
            </h3>
            <div className="space-y-2">
              {resolvedTickets.slice(0, 3).map((ticket) => (
                <Card
                  key={ticket.id}
                  className="cursor-pointer hover:bg-accent transition-colors opacity-75"
                  onClick={() => setSelectedTicket(ticket)}
                >
                  <CardContent className="p-3">
                    <div className="flex items-center justify-between mb-2">
                      <p className="font-medium text-sm">{ticket.title}</p>
                      <Badge variant="default" className="text-xs">
                        Resolved
                      </Badge>
                    </div>
                    <p className="text-xs text-muted-foreground line-clamp-2">
                      {ticket.description}
                    </p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        )}

        {!isLoading && tickets?.length === 0 && (
          <p className="text-sm text-muted-foreground text-center py-8">
            No tickets found
          </p>
        )}
      </div>

      {/* Create Ticket Dialog */}
      <Dialog open={createTicketOpen} onOpenChange={setCreateTicketOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Create New Ticket</DialogTitle>
            <DialogClose onClick={() => setCreateTicketOpen(false)} />
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="title">Title</Label>
              <Input
                id="title"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                placeholder="Brief description"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder="Detailed description of the issue"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="priority">Priority</Label>
              <Select
                id="priority"
                value={formData.priority}
                onChange={(e) => setFormData({ ...formData, priority: e.target.value })}
              >
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
                <option value="urgent">Urgent</option>
              </Select>
            </div>
            <div className="flex gap-2 justify-end">
              <Button variant="outline" onClick={() => setCreateTicketOpen(false)}>
                Cancel
              </Button>
              <Button onClick={handleCreateTicket} disabled={createTicketMutation.isPending}>
                {createTicketMutation.isPending ? 'Creating...' : 'Create Ticket'}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Ticket Detail Dialog */}
      <Dialog open={!!selectedTicket} onOpenChange={() => setSelectedTicket(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{selectedTicket?.title}</DialogTitle>
            <DialogClose onClick={() => setSelectedTicket(null)} />
          </DialogHeader>
          {selectedTicket && (
            <div className="space-y-4">
              <div>
                <p className="text-sm text-muted-foreground mb-2">Description</p>
                <p className="text-sm">{selectedTicket.description}</p>
              </div>
              <div className="flex items-center gap-2">
                <Badge variant="secondary">{selectedTicket.status}</Badge>
                <Badge variant={selectedTicket.priority === 'urgent' ? 'destructive' : 'default'}>
                  {selectedTicket.priority}
                </Badge>
              </div>
              <div className="text-sm text-muted-foreground">
                Created: {new Date(selectedTicket.createdAt).toLocaleString()}
              </div>
              {role === ROLES.PHARMACIST && selectedTicket.status !== 'resolved' && (
                <Button
                  className="w-full"
                  onClick={() => handleResolveTicket(selectedTicket.id)}
                  disabled={resolveTicketMutation.isPending}
                >
                  {resolveTicketMutation.isPending ? 'Resolving...' : 'Mark as Resolved'}
                </Button>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default ClinicalCommunication;

