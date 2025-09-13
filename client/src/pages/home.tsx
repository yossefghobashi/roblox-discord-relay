import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { Loader2, Send, Server, CheckCircle, AlertCircle, User } from "lucide-react";
import type { Message, RelayMessage } from "@shared/schema";

export default function Home() {
  const [formData, setFormData] = useState({
    username: "",
    message: ""
  });
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Fetch recent messages
  const { data: messages = [], isLoading: messagesLoading } = useQuery<Message[]>({
    queryKey: ["/api/messages"],
  });

  // Send message mutation
  const sendMessage = useMutation({
    mutationFn: async (data: RelayMessage) => {
      const response = await apiRequest("POST", "/api/relay", data);
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Success",
        description: "Message sent successfully to Discord!",
      });
      setFormData({ username: "", message: "" });
      queryClient.invalidateQueries({ queryKey: ["/api/messages"] });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to send message",
        variant: "destructive",
      });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.username.trim() || !formData.message.trim()) {
      toast({
        title: "Validation Error",
        description: "Please fill in all fields",
        variant: "destructive",
      });
      return;
    }

    if (formData.message.length > 2000) {
      toast({
        title: "Validation Error", 
        description: "Message is too long (max 2000 characters)",
        variant: "destructive",
      });
      return;
    }

    sendMessage.mutate({
      username: formData.username.trim(),
      message: formData.message.trim(),
    });
  };

  const formatTimeAgo = (timestamp: Date) => {
    const now = new Date();
    const diff = now.getTime() - new Date(timestamp).getTime();
    const minutes = Math.floor(diff / 60000);
    
    if (minutes < 1) return "Just now";
    if (minutes < 60) return `${minutes} minute${minutes > 1 ? 's' : ''} ago`;
    
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours} hour${hours > 1 ? 's' : ''} ago`;
    
    const days = Math.floor(hours / 24);
    return `${days} day${days > 1 ? 's' : ''} ago`;
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
                <svg viewBox="0 0 24 24" className="w-5 h-5 text-primary-foreground fill-current">
                  <path d="M20.317 4.37a19.791 19.791 0 0 0-4.885-1.515a.074.074 0 0 0-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 0 0-5.487 0a12.64 12.64 0 0 0-.617-1.25a.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 0 0 .031.057a19.9 19.9 0 0 0 5.993 3.03a.078.078 0 0 0 .084-.028a14.09 14.09 0 0 0 1.226-1.994a.076.076 0 0 0-.041-.106a13.107 13.107 0 0 1-1.872-.892a.077.077 0 0 1-.008-.128a10.2 10.2 0 0 0 .372-.292a.074.074 0 0 1 .077-.01c3.928 1.793 8.18 1.793 12.062 0a.074.074 0 0 1 .078.01c.12.098.246.198.373.292a.077.077 0 0 1-.006.127a12.299 12.299 0 0 1-1.873.892a.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028a19.839 19.839 0 0 0 6.002-3.03a.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.03zM8.02 15.33c-1.183 0-2.157-1.085-2.157-2.419c0-1.333.956-2.419 2.157-2.419c1.21 0 2.176 1.096 2.157 2.42c0 1.333-.956 2.418-2.157 2.418zm7.975 0c-1.183 0-2.157-1.085-2.157-2.419c0-1.333.955-2.419 2.157-2.419c1.21 0 2.176 1.096 2.157 2.42c0 1.333-.946 2.418-2.157 2.418z"/>
                </svg>
              </div>
              <div>
                <h1 className="text-xl font-semibold text-foreground">Discord Webhook Relay</h1>
                <p className="text-sm text-muted-foreground">Send messages to Discord channels</p>
              </div>
            </div>
            <div className="flex items-center space-x-2">
              <div className="flex items-center space-x-2">
                <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                <span className="text-sm text-muted-foreground">Server Online</span>
              </div>
            </div>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        <div className="max-w-2xl mx-auto space-y-8">
          
          {/* Server Status */}
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-medium text-foreground">Server Status</h2>
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-500/10 text-green-400 border border-green-500/20">
                  <div className="w-1.5 h-1.5 bg-green-500 rounded-full mr-1.5"></div>
                  Connected
                </span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                <div className="space-y-1">
                  <div className="text-muted-foreground">Port</div>
                  <div className="font-mono text-foreground">5000</div>
                </div>
                <div className="space-y-1">
                  <div className="text-muted-foreground">Endpoint</div>
                  <div className="font-mono text-foreground">/api/relay</div>
                </div>
                <div className="space-y-1">
                  <div className="text-muted-foreground">Method</div>
                  <div className="font-mono text-foreground">POST</div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Message Form */}
          <Card>
            <CardContent className="p-6">
              <h2 className="text-lg font-medium text-foreground mb-6">Send Message to Discord</h2>
              
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="username">Username</Label>
                  <Input
                    id="username"
                    data-testid="input-username"
                    placeholder="Enter your username"
                    value={formData.username}
                    onChange={(e) => setFormData(prev => ({ ...prev, username: e.target.value }))}
                    required
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="message">Message</Label>
                  <Textarea
                    id="message"
                    data-testid="textarea-message"
                    placeholder="Type your message here..."
                    rows={4}
                    value={formData.message}
                    onChange={(e) => setFormData(prev => ({ ...prev, message: e.target.value }))}
                    className="resize-none"
                    required
                  />
                  <div className="text-xs text-muted-foreground text-right">
                    <span className={formData.message.length > 2000 ? "text-destructive" : ""}>
                      {formData.message.length}
                    </span>/2000 characters
                  </div>
                </div>

                <Button 
                  type="submit" 
                  data-testid="button-send"
                  className="w-full"
                  disabled={sendMessage.isPending}
                >
                  {sendMessage.isPending ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Sending...
                    </>
                  ) : (
                    <>
                      <Send className="w-4 h-4 mr-2" />
                      Send to Discord
                    </>
                  )}
                </Button>
              </form>
            </CardContent>
          </Card>

          {/* Recent Messages */}
          <Card>
            <CardContent className="p-6">
              <h2 className="text-lg font-medium text-foreground mb-4">Recent Messages</h2>
              
              <div className="space-y-3" data-testid="message-history">
                {messagesLoading ? (
                  <div className="flex items-center justify-center py-8">
                    <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
                  </div>
                ) : messages.length === 0 ? (
                  <div className="text-center py-8 text-muted-foreground">
                    <Server className="w-12 h-12 mx-auto mb-3 opacity-50" />
                    <p>No messages sent yet</p>
                    <p className="text-sm">Send your first message above!</p>
                  </div>
                ) : (
                  messages.map((message) => (
                    <div 
                      key={message.id} 
                      className="flex items-start space-x-3 p-3 bg-muted/50 rounded-md border border-border/50"
                      data-testid={`message-${message.id}`}
                    >
                      <div className="w-8 h-8 bg-primary/20 rounded-full flex items-center justify-center flex-shrink-0">
                        <User className="w-4 h-4 text-primary" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center space-x-2 mb-1">
                          <span className="font-medium text-foreground text-sm" data-testid={`username-${message.id}`}>
                            {message.username}
                          </span>
                          <span className="text-xs text-muted-foreground" data-testid={`timestamp-${message.id}`}>
                            {formatTimeAgo(message.timestamp)}
                          </span>
                          <div className="flex items-center space-x-1">
                            {message.status === "delivered" ? (
                              <>
                                <CheckCircle className="w-3 h-3 text-green-500" />
                                <span className="text-xs text-green-400">Delivered</span>
                              </>
                            ) : (
                              <>
                                <AlertCircle className="w-3 h-3 text-destructive" />
                                <span className="text-xs text-destructive">Failed</span>
                              </>
                            )}
                          </div>
                        </div>
                        <p className="text-sm text-foreground" data-testid={`content-${message.id}`}>
                          {message.content}
                        </p>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </CardContent>
          </Card>

          {/* API Documentation */}
          <Card>
            <CardContent className="p-6">
              <h2 className="text-lg font-medium text-foreground mb-4">API Documentation</h2>
              
              <div className="space-y-4">
                <div className="bg-muted/50 rounded-md p-4 border border-border/50">
                  <div className="flex items-center space-x-2 mb-2">
                    <span className="inline-flex items-center px-2 py-1 rounded text-xs font-medium bg-green-500/10 text-green-400 border border-green-500/20">
                      POST
                    </span>
                    <span className="font-mono text-sm text-foreground">/api/relay</span>
                  </div>
                  <p className="text-sm text-muted-foreground mb-3">Send a message to Discord via webhook</p>
                  
                  <div className="space-y-3">
                    <div>
                      <h4 className="text-sm font-medium text-foreground mb-2">Request Body</h4>
                      <pre className="bg-background border border-border rounded p-3 text-xs font-mono text-foreground overflow-x-auto">
{`{
  "username": "string",
  "message": "string"
}`}
                      </pre>
                    </div>
                    
                    <div>
                      <h4 className="text-sm font-medium text-foreground mb-2">Response</h4>
                      <pre className="bg-background border border-border rounded p-3 text-xs font-mono text-foreground overflow-x-auto">
{`{
  "success": true,
  "message": "Message sent successfully",
  "timestamp": "2024-01-15T10:30:00Z"
}`}
                      </pre>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                  <div className="space-y-2">
                    <h4 className="font-medium text-foreground">Content-Type</h4>
                    <code className="text-xs bg-muted px-2 py-1 rounded font-mono">application/json</code>
                  </div>
                  <div className="space-y-2">
                    <h4 className="font-medium text-foreground">Rate Limit</h4>
                    <span className="text-muted-foreground">10 requests/minute</span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

        </div>
      </main>

      <footer className="border-t border-border mt-16">
        <div className="container mx-auto px-4 py-6">
          <div className="flex items-center justify-between text-sm text-muted-foreground">
            <div className="flex items-center space-x-4">
              <span>Discord Webhook Relay</span>
              <span>•</span>
              <span>Node.js + Express</span>
            </div>
            <div className="flex items-center space-x-2">
              <Server className="w-4 h-4" />
              <span>Port 5000</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
