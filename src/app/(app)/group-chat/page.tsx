"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { GroupChatView } from "@/components/group-chat/group-chat-view";
import { GroupList } from "@/components/group-chat/group-list";
import { CreateGroupDialog } from "@/components/group-chat/create-group-dialog";
import { Button } from "@/components/ui/button";
import { Users } from "lucide-react";

export default function GroupChatPage() {
  const [selectedGroupId, setSelectedGroupId] = useState<string | null>(null);
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);

  return (
    <div className="flex h-screen bg-[#0a0a0a]">
      {/* Sidebar - Group List */}
      <div className="w-80 border-r border-gray-800 flex flex-col bg-[#111111]">
        <div className="p-4 border-b border-gray-800">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Users className="w-5 h-5 text-purple-400" />
              <h1 className="text-xl font-bold text-white">المحادثات الجماعية</h1>
            </div>
          </div>
          <Button
            onClick={() => setIsCreateDialogOpen(true)}
            className="w-full bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700"
          >
            <Users className="w-4 h-4 ml-2" />
            إنشاء مجموعة جديدة
          </Button>
        </div>

        <GroupList
          selectedGroupId={selectedGroupId}
          onSelectGroup={setSelectedGroupId}
          refreshKey={refreshKey}
        />
      </div>

      {/* Main Chat Area */}
      <div className="flex-1">
        {selectedGroupId ? (
          <GroupChatView groupId={selectedGroupId} />
        ) : (
          <div className="flex items-center justify-center h-full">
            <div className="text-center">
              <Users className="w-16 h-16 text-gray-600 mx-auto mb-4" />
              <h2 className="text-xl font-semibold text-gray-400 mb-2">
                اختر مجموعة للمحادثة
              </h2>
              <p className="text-gray-500">
                أو أنشئ مجموعة جديدة للبدء
              </p>
            </div>
          </div>
        )}
      </div>

      <CreateGroupDialog
        open={isCreateDialogOpen}
        onOpenChange={setIsCreateDialogOpen}
        onGroupCreated={(groupId) => {
          setSelectedGroupId(groupId);
          setRefreshKey(prev => prev + 1);
        }}
      />
    </div>
  );
}
