"use client"

import { useState } from "react"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { CopiesTab } from "./copies-tab"
import { ChatTab } from "./chat-tab"
import { FilesTab } from "./files-tab"
import { InfoTab } from "./info-tab"

type Project = {
  id: string
  name: string
  clientName: string
  clientSite: string | null
  offer: string
  focus: string
  niche: string | null
  status: string
  files: Array<{ id: string; name: string; type: string; createdAt: Date }>
  copies: Array<{
    id: string
    title: string
    category: string
    framework: string | null
    funnelStage: string
    options: string
    status: string
    feedback: string | null
    createdAt: Date
    user: { name: string | null }
  }>
  chats: Array<{ id: string; title: string | null; updatedAt: Date }>
}

export function ProjectTabs({
  project,
  userRole,
  userId,
}: {
  project: Project
  userRole: string
  userId: string
}) {
  const [copies, setCopies] = useState(project.copies)
  const [chats, setChats] = useState(project.chats)

  return (
    <Tabs defaultValue="copies">
      <TabsList className="mb-6">
        <TabsTrigger value="copies">Copies ({copies.length})</TabsTrigger>
        <TabsTrigger value="chat">Chat ({chats.length})</TabsTrigger>
        <TabsTrigger value="files">Arquivos ({project.files.length})</TabsTrigger>
        <TabsTrigger value="info">Briefing</TabsTrigger>
      </TabsList>

      <TabsContent value="copies">
        <CopiesTab
          project={project}
          copies={copies}
          setCopies={setCopies}
          userRole={userRole}
        />
      </TabsContent>

      <TabsContent value="chat">
        <ChatTab
          projectId={project.id}
          chats={chats}
          setChats={setChats}
        />
      </TabsContent>

      <TabsContent value="files">
        <FilesTab files={project.files} projectId={project.id} />
      </TabsContent>

      <TabsContent value="info">
        <InfoTab project={project} />
      </TabsContent>
    </Tabs>
  )
}
