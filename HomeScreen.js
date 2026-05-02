import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, TouchableOpacity, FlatList, Alert, Modal, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { signOut } from 'firebase/auth';
import { collection, addDoc, query, orderBy, onSnapshot, deleteDoc, doc } from 'firebase/firestore';
import { auth, db } from '../config/firebaseConfig';
import { GlobalStyles } from '../styles/GlobalStyles';

export default function HomeScreen({ navigation }) {
  const [note, setNote] = useState('');
  const [notes, setNotes] = useState([]);
  const [loading, setLoading] = useState(false);
  const [deleteModal, setDeleteModal] = useState(null);
  const [successModal, setSuccessModal] = useState(false);
  const [errorModal, setErrorModal] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [isDeleting, setIsDeleting] = useState(false);
  const user = auth.currentUser;

  useEffect(() => {
    if (user) {
      loadNotes();
    }
  }, []);

  const loadNotes = () => {
    const notesRef = collection(db, 'users', user.uid, 'notes');
    const q = query(notesRef, orderBy('timestamp', 'desc'));
    
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const notesList = [];
      snapshot.forEach((doc) => {
        notesList.push({
          id: doc.id,
          text: doc.data().text,
          timestamp: doc.data().timestamp
        });
      });
      setNotes(notesList);
    });
    
    return unsubscribe;
  };

  const saveNote = async () => {
    if (!note.trim()) {
      setErrorMessage('Please add some text to save');
      setErrorModal(true);
      return;
    }
    setLoading(true);
    try {
      const notesRef = collection(db, 'users', user.uid, 'notes');
      await addDoc(notesRef, {
        text: note.trim(),
        email: user.email,
        date: new Date().toLocaleString(),
        timestamp: Date.now()
      });
      setNote('');
      setSuccessMessage('Note saved successfully!');
      setSuccessModal(true);
    } catch (error) {
      setErrorMessage('Failed to save note: ' + error.message);
      setErrorModal(true);
    }
    setLoading(false);
  };

  const deleteNote = async () => {
    if (!deleteModal) return;
    setIsDeleting(true);
    try {
      const noteRef = doc(db, 'users', user.uid, 'notes', deleteModal.id);
      await deleteDoc(noteRef);
      setDeleteModal(null);
      setSuccessMessage('Note removed successfully.');
      setSuccessModal(true);
    } catch (error) {
      setErrorMessage('Failed to delete note. Please try again.');
      setErrorModal(true);
    }
    setIsDeleting(false);
  };

  const handleLogout = async () => {
    Alert.alert('Logout', 'Are you sure?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Logout', onPress: async () => { await signOut(auth); navigation.replace('Login'); } }
    ]);
  };

  // ✅ Sirf note dikhega - Email aur Date nahi dikhega
  const renderNote = ({ item }) => (
    <View style={GlobalStyles.noteCard}>
      <Text style={GlobalStyles.noteText}>{item.text}</Text>
      <TouchableOpacity onPress={() => setDeleteModal(item)}>
        <Ionicons name="trash-outline" size={22} color="#FF3B30" />
      </TouchableOpacity>
    </View>
  );

  return (
    <View style={GlobalStyles.container}>
      <View style={{ alignItems: 'center', marginBottom: 20 }}>
        <Text style={GlobalStyles.title}>Welcome to Notes App! ✨</Text>
      </View>

      <Text style={[GlobalStyles.text, { fontWeight: 'bold', marginBottom: 5 }]}>Enter your Note</Text>
      <TextInput placeholder="Type your note here..." style={GlobalStyles.input} value={note} onChangeText={setNote} multiline />
      
      <TouchableOpacity style={[GlobalStyles.buttonSecondary, loading && { opacity: 0.6 }]} onPress={saveNote} disabled={loading}>
        {loading ? <ActivityIndicator color="#fff" /> : <Text style={GlobalStyles.buttonSecondaryText}>Save Note</Text>}
      </TouchableOpacity>

      {notes.length === 0 ? (
        <View style={GlobalStyles.emptyContainer}>
          <Ionicons name="document-text-outline" size={60} color="#ccc" />
          <Text style={GlobalStyles.emptyText}>Start by saving your first note. ❤️</Text>
        </View>
      ) : (
        <>
          <Text style={[GlobalStyles.text, { fontWeight: 'bold', marginTop: 20, marginBottom: 10 }]}>Your Saved Notes ({notes.length})</Text>
          <FlatList data={notes} keyExtractor={(item) => item.id} renderItem={renderNote} showsVerticalScrollIndicator={false} />
        </>
      )}

      <TouchableOpacity style={GlobalStyles.buttonDanger} onPress={handleLogout}>
        <Text style={GlobalStyles.buttonDangerText}>Logout</Text>
      </TouchableOpacity>

      {/* Success Modal */}
      <Modal transparent visible={successModal} animationType="fade" onRequestClose={() => setSuccessModal(false)}>
        <View style={GlobalStyles.modalOverlay}>
          <View style={GlobalStyles.successModal}>
            <View style={GlobalStyles.successIcon}><Ionicons name="checkmark" size={30} color="#fff" /></View>
            <Text style={GlobalStyles.successTitle}>Success</Text>
            <Text style={GlobalStyles.successText}>{successMessage}</Text>
            <TouchableOpacity style={GlobalStyles.successButton} onPress={() => setSuccessModal(false)}>
              <Text style={GlobalStyles.buttonPrimaryText}>OK</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Error Modal */}
      <Modal transparent visible={errorModal} animationType="fade" onRequestClose={() => setErrorModal(false)}>
        <View style={GlobalStyles.modalOverlay}>
          <View style={[GlobalStyles.successModal, { backgroundColor: '#fff' }]}>
            <View style={[GlobalStyles.successIcon, { backgroundColor: '#FF3B30' }]}><Ionicons name="alert" size={30} color="#fff" /></View>
            <Text style={GlobalStyles.successTitle}>Error</Text>
            <Text style={GlobalStyles.successText}>{errorMessage}</Text>
            <TouchableOpacity style={[GlobalStyles.successButton, { backgroundColor: '#FF3B30' }]} onPress={() => setErrorModal(false)}>
              <Text style={GlobalStyles.buttonPrimaryText}>OK</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal transparent visible={deleteModal !== null} animationType="fade" onRequestClose={() => setDeleteModal(null)}>
        <View style={GlobalStyles.modalOverlay}>
          <View style={GlobalStyles.modalContent}>
            <Text style={GlobalStyles.modalTitle}>Confirm Delete</Text>
            <Text style={GlobalStyles.modalText}>Are you sure you want to delete this note?</Text>
            <View style={GlobalStyles.modalButtons}>
              <TouchableOpacity style={GlobalStyles.modalButtonCancel} onPress={() => setDeleteModal(null)}>
                <Text style={GlobalStyles.modalButtonCancelText}>CANCEL</Text>
              </TouchableOpacity>
              <TouchableOpacity style={GlobalStyles.modalButtonDelete} onPress={deleteNote} disabled={isDeleting}>
                <Text style={GlobalStyles.modalButtonDeleteText}>{isDeleting ? 'Deleting...' : 'DELETE'}</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}