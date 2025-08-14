"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { X, Send, Phone, Video } from "lucide-react"

interface ExpertChatProps {
  expertName: string
  caseData: any
  onClose: () => void
}

export function ExpertChat({ expertName, caseData, onClose }: ExpertChatProps) {
  const [messages, setMessages] = useState([
    {
      id: 1,
      sender: "expert",
      content: `مرحباً! أنا ${expertName}. لقد راجعت قضيتك وأنا مستعد لمساعدتك. كيف يمكنني أن أساعدك؟`,
      timestamp: new Date(),
    },
  ])
  const [newMessage, setNewMessage] = useState("")

  const handleSendMessage = () => {
    if (!newMessage.trim()) return

    const userMessage = {
      id: messages.length + 1,
      sender: "user",
      content: newMessage,
      timestamp: new Date(),
    }

    setMessages([...messages, userMessage])
    setNewMessage("")

    // محاكاة رد الخبير
    setTimeout(() => {
      const expertReply = {
        id: messages.length + 2,
        sender: "expert",
        content: "شكراً لك على سؤالك. دعني أراجع التفاصيل وأعطيك رأيي المهني...",
        timestamp: new Date(),
      }
      setMessages((prev) => [...prev, expertReply])
    }, 1000)
  }

  return (
    <Card className="w-full max-w-2xl mx-auto">
      <CardHeader className="flex flex-row items-center justify-between">
        <div className="flex items-center space-x-4 space-x-reverse">
          <Avatar>
            <AvatarImage src="/placeholder.svg" />
            <AvatarFallback>{expertName.charAt(0)}</AvatarFallback>
          </Avatar>
          <div>
            <CardTitle className="text-lg">{expertName}</CardTitle>
            <div className="flex items-center space-x-2 space-x-reverse">
              <Badge variant="secondary">متاح الآن</Badge>
              <span className="text-sm text-gray-500">خبير قانوني</span>
            </div>
          </div>
        </div>
        <div className="flex items-center space-x-2 space-x-reverse">
          <Button size="sm" variant="outline">
            <Phone className="h-4 w-4" />
          </Button>
          <Button size="sm" variant="outline">
            <Video className="h-4 w-4" />
          </Button>
          <Button size="sm" variant="ghost" onClick={onClose}>
            <X className="h-4 w-4" />
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {/* Messages */}
          <ScrollArea className="h-64 border rounded p-4">
            <div className="space-y-4">
              {messages.map((message) => (
                <div key={message.id} className={`flex ${message.sender === "user" ? "justify-end" : "justify-start"}`}>
                  <div
                    className={`max-w-[70%] p-3 rounded-lg ${
                      message.sender === "user" ? "bg-blue-600 text-white" : "bg-gray-100 text-gray-900"
                    }`}
                  >
                    <p className="text-sm">{message.content}</p>
                    <p className="text-xs opacity-70 mt-1">
                      {message.timestamp.toLocaleTimeString("ar-YE", {
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </ScrollArea>

          {/* Message Input */}
          <div className="flex space-x-2 space-x-reverse">
            <Input
              placeholder="اكتب رسالتك..."
              value={newMessage}
              onChange={(e) => setNewMessage(e.target.value)}
              onKeyPress={(e) => e.key === "Enter" && handleSendMessage()}
              className="flex-1"
            />
            <Button onClick={handleSendMessage} disabled={!newMessage.trim()}>
              <Send className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
