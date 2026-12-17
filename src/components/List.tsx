'use client';

import { useCallback, useMemo, useState } from 'react';
import Link from 'next/link';
import { arrayMove } from '@dnd-kit/sortable';
import ItemLinksModal from './ItemLinksModal';
import RemindersFrequencyModal from './RemindersFrequencyModal';
import type { DragEndEvent } from '@dnd-kit/core';
import {
  DndContext,
  PointerSensor,
  TouchSensor,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import {
  SortableContext,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import SortableItem from './SortableItem';
import { useList } from '../../app/context/ListContext';
import type { NewItemLink } from './ItemLinks';
import { useNotifications } from '../../app/context/NotificationsSlideoutContext';

import '../styles/list.scss';
import type { ItemReminder } from '../helpers/calendarHelpers';

const List = () => {
  const {
    lists,
    selectedListId,
    setLists,
    isLoading,
    syncEditedState,
    addLinkToItem,
    saveReminderForItem,
    deleteReminderForItem,
  } = useList();
  const [activeLinksItemId, setActiveLinksItemId] = useState<string | null>(
    null,
  );

  const [activeReminderItemId, setActiveReminderItemId] = useState<
    string | null
  >(null);

  const activeList = lists.find((list) => list.id === selectedListId);

  const { showNotification } = useNotifications();

  const activeLinksItem = activeList?.items.find(
    (item) => item.id === activeLinksItemId,
  );

  const activeReminderItem = activeList?.items.find(
    (item) => item.id === activeReminderItemId,
  );

  /**
   * Adds a link to the list item chosen by the user.
   *
   * @param link The new link being added to the list item
   * @returns a boolean value as a Promise
   */
  const handleAddLink = async (link: NewItemLink): Promise<boolean> => {
    if (!activeList || !activeLinksItemId) return false;

    try {
      await addLinkToItem(activeList.id, activeLinksItemId, link);
      return true;
    } catch (error) {
      console.error('Failed to save item link:', error);
      showNotification('error', 'Unable to save link. Please try again.');
      return false;
    }
  };

  /**
   * Adds a calendar reminder for the list item chosen by the user.
   *
   * @param reminder - The calendar reminder for the list item
   * @returns a boolean value as a Promise
   */
  const handleAddReminderToListItem = async (
    reminder: ItemReminder,
  ): Promise<boolean> => {
    if (!activeList || !activeReminderItemId) return false;

    try {
      await saveReminderForItem(activeList.id, activeReminderItemId, reminder);
      return true;
    } catch (error) {
      console.error('Failed to save remindr for the current item:', error);
      showNotification('error', 'Unable to save reminder. Please try again.');
      return false;
    }
  };

  /**
   * Deletes a reminder that was set for a given list item, if the user decides to delete it.
   *
   * @returns a boolean - true if the reminder for the list item was successfully deleted, and false otherwise.
   */
  const handleDeleteReminderFromListItem = async (): Promise<boolean> => {
    if (!activeList || !activeReminderItemId) return false;

    try {
      await deleteReminderForItem(activeList.id, activeReminderItemId);
      return true;
    } catch (error) {
      console.error('Failed to delete reminder for the current item:', error);
      showNotification('error', 'Unable to delete reminder. Please try again.');
      return false;
    }
  };

  // This MUST come before any conditionals since it is a hook - one of the rules of hooks
  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    }),

    useSensor(TouchSensor, {
      activationConstraint: {
        delay: 150,
        tolerance: 5,
      },
    }),
  );

  /**
   * Handles the sequence of events after the user has finished dragging a SortableItem.
   * This function will a. update list data in which a SortableItem gets dragged and dropped,
   * b. check if the list has actually been updated by the user, and if so, returns that list, with the updated index of the moved list item.
   */
  const handleOnDragEnd = useCallback(
    (event: DragEndEvent) => {
      const { active, over } = event;

      if (!over || active.id === over.id) return;

      setLists((prevLists) => {
        let updatedList: (typeof prevLists)[number] | null = null;

        const updatedLists = prevLists.map((list) => {
          if (list.id !== selectedListId) return list;

          const oldIndex = list.items.findIndex((i) => i.id === active.id);
          const newIndex = list.items.findIndex((i) => i.id === over.id);

          if (oldIndex === -1 || newIndex === -1) return list;

          updatedList = {
            ...list,
            items: arrayMove(list.items, oldIndex, newIndex),
          };

          return updatedList;
        });

        if (selectedListId && updatedList) {
          syncEditedState(updatedList);
        }

        return updatedLists;
      });
    },
    [selectedListId, setLists, syncEditedState],
  );

  const sortableItems = useMemo(
    () => activeList?.items.map((item) => item.id) ?? [],
    [activeList?.items],
  );

  if (isLoading) {
    return (
      <p className='loading-screen'>Retreiving your lists, almost there..</p>
    );
  }

  if (lists.length === 0) {
    return (
      <div className='no-lists'>
        You have not created a list yet.{' '}
        <Link href='/create-list/step-1'>Create one now.</Link>
      </div>
    );
  }

  if (!activeList) return null;

  return (
    <div className='list-wrapper'>
      <DndContext sensors={sensors} onDragEnd={handleOnDragEnd}>
        <SortableContext
          items={sortableItems}
          strategy={verticalListSortingStrategy}
        >
          <ul className='individual-list-container'>
            {activeList.items.map((item) => (
              <SortableItem
                listName={activeList.listName}
                key={item.id}
                id={item.id}
                itemText={item.itemText}
                completed={item.completed}
                onOpenLinks={() => setActiveLinksItemId(item.id)}
                onOpenReminders={() => setActiveReminderItemId(item.id)}
                linkCount={item.links?.length ?? 0}
                hasReminder={Boolean(item.reminder)}
              />
            ))}
          </ul>
        </SortableContext>
      </DndContext>
      {activeLinksItem && (
        <ItemLinksModal
          itemName={activeLinksItem.itemText}
          links={activeLinksItem.links ?? []}
          onAddLink={handleAddLink}
          onClose={() => setActiveLinksItemId(null)}
        />
      )}
      {activeReminderItem && (
        <RemindersFrequencyModal
          itemName={activeReminderItem.itemText}
          itemReminder={activeReminderItem.reminder}
          onClose={() => setActiveReminderItemId(null)}
          onSaveReminder={handleAddReminderToListItem}
          onDeleteReminder={handleDeleteReminderFromListItem}
        />
      )}
    </div>
  );
};

export default List;
