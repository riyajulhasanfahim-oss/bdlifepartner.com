import { useCallback, useEffect, useState } from 'react';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  writeBatch,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import { MEMBERSHIP_PLANS } from '../data/bilingual';
import { SAMPLE_PRIVATE_CONTACTS, SAMPLE_PROFILES } from '../data/sampleProfiles';
import { useMatrimony } from '../context/MatrimonyContext';
import {
  sanitizeText,
  type AdminEntry,
  type AssistedRequest,
  type MembershipOrder,
  type MembershipPlanId,
  type PrivateContact,
  type ProfileReport,
  type PublicProfile,
  type UserAccount,
} from '../types/matrimony';

export function useAdminData() {
  const { user, isAdmin, lang, showToast, refreshDirectory } = useMatrimony();

  const [loading, setLoading] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [adminProfiles, setAdminProfiles] = useState<PublicProfile[]>([]);
  const [users, setUsers] = useState<UserAccount[]>([]);
  const [orders, setOrders] = useState<MembershipOrder[]>([]);
  const [assistedRequests, setAssistedRequests] = useState<AssistedRequest[]>([]);
  const [reports, setReports] = useState<ProfileReport[]>([]);
  const [admins, setAdmins] = useState<AdminEntry[]>([]);

  const loadAll = useCallback(async () => {
    if (!user || !isAdmin) return;
    setLoading(true);
    try {
      const [profSnap, userSnap, orderSnap, assistedSnap, reportSnap, adminSnap] =
        await Promise.all([
          getDocs(query(collection(db, 'profiles'), limit(120))),
          getDocs(query(collection(db, 'users'), limit(120))),
          getDocs(query(collection(db, 'membershipOrders'), limit(120))),
          getDocs(query(collection(db, 'assistedRequests'), limit(120))),
          getDocs(query(collection(db, 'reports'), limit(120))),
          getDocs(query(collection(db, 'admins'), limit(50))),
        ]);

      setAdminProfiles(
        profSnap.docs.map((d) => ({
          ...(d.data() as Omit<PublicProfile, 'id'>),
          id: d.id,
          isCatalog: false,
        })),
      );
      setUsers(userSnap.docs.map((d) => d.data() as UserAccount));
      setOrders(
        orderSnap.docs.map((d) => ({
          ...(d.data() as Omit<MembershipOrder, 'id'>),
          id: d.id,
        })),
      );
      setAssistedRequests(
        assistedSnap.docs.map((d) => ({
          ...(d.data() as Omit<AssistedRequest, 'id'>),
          id: d.id,
        })),
      );
      setReports(
        reportSnap.docs.map((d) => ({
          ...(d.data() as Omit<ProfileReport, 'id'>),
          id: d.id,
        })),
      );
      setAdmins(adminSnap.docs.map((d) => d.data() as AdminEntry));
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, 'admin_dashboard');
    } finally {
      setLoading(false);
    }
  }, [user, isAdmin]);

  useEffect(() => {
    if (user && isAdmin) {
      void loadAll();
    }
  }, [user, isAdmin, loadAll]);

  const toggleProfileField = useCallback(
    async (
      profile: PublicProfile,
      field: 'isVerified' | 'isFeatured' | 'status',
    ) => {
      if (!isAdmin) return;
      setBusyId(profile.id);
      const nextVal =
        field === 'status'
          ? profile.status === 'active'
            ? 'paused'
            : 'active'
          : !profile[field];
      try {
        await updateDoc(doc(db, 'profiles', profile.id), {
          [field]: nextVal,
          updatedAt: serverTimestamp(),
        });
        setAdminProfiles((prev) =>
          prev.map((p) => (p.id === profile.id ? { ...p, [field]: nextVal } : p)),
        );
        await refreshDirectory();
        showToast(
          'success',
          lang === 'bn'
            ? `${profile.profileCode} সফলভাবে হালনাগাদ হয়েছে।`
            : `${profile.profileCode} updated successfully.`,
        );
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, `profiles/${profile.id}`);
      } finally {
        setBusyId(null);
      }
    },
    [isAdmin, lang, showToast, refreshDirectory],
  );

  const deleteProfileRecord = useCallback(
    async (profile: PublicProfile) => {
      if (!isAdmin) return;
      setBusyId(profile.id);
      try {
        // Attempt to remove isolated private contact first if present
        try {
          await deleteDoc(doc(db, 'profiles', profile.id, 'private', 'contact'));
        } catch {
          // Ignore if private contact document does not exist
        }
        await deleteDoc(doc(db, 'profiles', profile.id));
        setAdminProfiles((prev) => prev.filter((p) => p.id !== profile.id));
        await refreshDirectory();
        showToast(
          'success',
          lang === 'bn'
            ? `${profile.profileCode} মুছে ফেলা হয়েছে।`
            : `${profile.profileCode} deleted.`,
        );
      } catch (error) {
        handleFirestoreError(error, OperationType.DELETE, `profiles/${profile.id}`);
      } finally {
        setBusyId(null);
      }
    },
    [isAdmin, lang, showToast, refreshDirectory],
  );

  const fetchPrivateContact = useCallback(
    async (profileId: string): Promise<PrivateContact | null> => {
      if (!isAdmin) return null;
      try {
        const snap = await getDoc(doc(db, 'profiles', profileId, 'private', 'contact'));
        return snap.exists() ? (snap.data() as PrivateContact) : null;
      } catch (error) {
        handleFirestoreError(error, OperationType.GET, `profiles/${profileId}/private/contact`);
        return null;
      }
    },
    [isAdmin],
  );

  const updateUserMembership = useCallback(
    async (uid: string, membershipPlan: MembershipPlanId, contactCredits: number) => {
      if (!isAdmin) return;
      const safeCredits = Math.max(0, Math.min(1000, Math.floor(contactCredits)));
      setBusyId(uid);
      try {
        await updateDoc(doc(db, 'users', uid), {
          membershipPlan,
          contactCredits: safeCredits,
          updatedAt: serverTimestamp(),
        });
        setUsers((prev) =>
          prev.map((u) =>
            u.uid === uid
              ? { ...u, membershipPlan, contactCredits: safeCredits }
              : u,
          ),
        );
        showToast(
          'success',
          lang === 'bn'
            ? 'সদস্যের প্ল্যান ও ক্রেডিট আপডেট হয়েছে।'
            : 'Member plan and credits updated.',
        );
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, `users/${uid}`);
      } finally {
        setBusyId(null);
      }
    },
    [isAdmin, lang, showToast],
  );

  const updateOrderStatus = useCallback(
    async (orderId: string, status: MembershipOrder['status']) => {
      if (!isAdmin) return;
      const targetOrder = orders.find((o) => o.id === orderId);
      setBusyId(orderId);
      try {
        if (
          status === 'active' &&
          targetOrder &&
          targetOrder.status !== 'active'
        ) {
          const plan = MEMBERSHIP_PLANS.find((p) => p.id === targetOrder.planId);
          const creditsToAdd = plan?.credits ?? 50;
          const userSnap = await getDoc(doc(db, 'users', targetOrder.userId));
          const currentCredits = userSnap.exists()
            ? Number((userSnap.data() as UserAccount).contactCredits || 0)
            : 0;
          const nextCredits = Math.min(1000, currentCredits + creditsToAdd);

          const batch = writeBatch(db);
          batch.update(doc(db, 'membershipOrders', orderId), { status: 'active' });
          if (userSnap.exists()) {
            batch.update(doc(db, 'users', targetOrder.userId), {
              membershipPlan: targetOrder.planId,
              contactCredits: nextCredits,
              updatedAt: serverTimestamp(),
            });
          }
          await batch.commit();

          setOrders((prev) =>
            prev.map((o) => (o.id === orderId ? { ...o, status: 'active' } : o)),
          );
          setUsers((prev) =>
            prev.map((u) =>
              u.uid === targetOrder.userId
                ? {
                    ...u,
                    membershipPlan: targetOrder.planId,
                    contactCredits: nextCredits,
                  }
                : u,
            ),
          );
          showToast(
            'success',
            lang === 'bn'
              ? `পেমেন্ট অনুমোদিত! সদস্যের ${targetOrder.planName} প্যাকেজ ও ${nextCredits}টি যোগাযোগ অ্যাক্টিভ হয়েছে।`
              : `Payment approved! Member's ${targetOrder.planName} plan and ${nextCredits} contact credits are now active.`,
          );
        } else {
          await updateDoc(doc(db, 'membershipOrders', orderId), { status });
          setOrders((prev) =>
            prev.map((o) => (o.id === orderId ? { ...o, status } : o)),
          );
          showToast(
            'success',
            lang === 'bn'
              ? status === 'cancelled'
                ? 'পেমেন্ট অনুরোধ বাতিল করা হয়েছে।'
                : 'অর্ডারের অবস্থা আপডেট হয়েছে।'
              : status === 'cancelled'
                ? 'Payment request rejected/cancelled.'
                : 'Order status updated.',
          );
        }
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, `membershipOrders/${orderId}`);
      } finally {
        setBusyId(null);
      }
    },
    [isAdmin, orders, lang, showToast],
  );

  const updateAssistedStatus = useCallback(
    async (requestId: string, status: AssistedRequest['status']) => {
      if (!isAdmin) return;
      setBusyId(requestId);
      try {
        await updateDoc(doc(db, 'assistedRequests', requestId), { status });
        setAssistedRequests((prev) =>
          prev.map((r) => (r.id === requestId ? { ...r, status } : r)),
        );
        showToast(
          'success',
          lang === 'bn'
            ? 'ঘটক সেবার অনুরোধ আপডেট হয়েছে।'
            : 'Assisted request status updated.',
        );
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, `assistedRequests/${requestId}`);
      } finally {
        setBusyId(null);
      }
    },
    [isAdmin, lang, showToast],
  );

  const updateReportStatus = useCallback(
    async (reportId: string, status: ProfileReport['status']) => {
      if (!isAdmin) return;
      setBusyId(reportId);
      try {
        await updateDoc(doc(db, 'reports', reportId), { status });
        setReports((prev) =>
          prev.map((r) => (r.id === reportId ? { ...r, status } : r)),
        );
        showToast(
          'success',
          lang === 'bn' ? 'রিপোর্ট স্ট্যাটাস আপডেট হয়েছে।' : 'Report status updated.',
        );
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, `reports/${reportId}`);
      } finally {
        setBusyId(null);
      }
    },
    [isAdmin, lang, showToast],
  );

  const deleteReport = useCallback(
    async (reportId: string) => {
      if (!isAdmin) return;
      setBusyId(reportId);
      try {
        await deleteDoc(doc(db, 'reports', reportId));
        setReports((prev) => prev.filter((r) => r.id !== reportId));
        showToast(
          'success',
          lang === 'bn' ? 'রিপোর্ট মুছে ফেলা হয়েছে।' : 'Report removed.',
        );
      } catch (error) {
        handleFirestoreError(error, OperationType.DELETE, `reports/${reportId}`);
      } finally {
        setBusyId(null);
      }
    },
    [isAdmin, lang, showToast],
  );

  const grantAdminRole = useCallback(
    async (target: UserAccount) => {
      if (!user || !isAdmin) return;
      setBusyId(target.uid);
      try {
        const entry = {
          uid: target.uid,
          email: sanitizeText(target.email, 120),
          displayName: sanitizeText(target.displayName, 100),
          addedBy: user.uid,
          createdAt: serverTimestamp(),
        };
        await setDoc(doc(db, 'admins', target.uid), entry);
        setAdmins((prev) => {
          const without = prev.filter((a) => a.uid !== target.uid);
          return [
            {
              uid: entry.uid,
              email: entry.email,
              displayName: entry.displayName,
              addedBy: entry.addedBy,
            },
            ...without,
          ];
        });
        showToast(
          'success',
          lang === 'bn'
            ? `${target.displayName}-কে এডমিন অ্যাক্সেস দেওয়া হয়েছে।`
            : `Admin access granted to ${target.displayName}.`,
        );
      } catch (error) {
        handleFirestoreError(error, OperationType.CREATE, `admins/${target.uid}`);
      } finally {
        setBusyId(null);
      }
    },
    [user, isAdmin, lang, showToast],
  );

  const revokeAdminRole = useCallback(
    async (adminUid: string) => {
      if (!user || !isAdmin || adminUid === user.uid) return;
      setBusyId(adminUid);
      try {
        await deleteDoc(doc(db, 'admins', adminUid));
        setAdmins((prev) => prev.filter((a) => a.uid !== adminUid));
        showToast(
          'success',
          lang === 'bn' ? 'এডমিন অ্যাক্সেস বাতিল করা হয়েছে।' : 'Admin access revoked.',
        );
      } catch (error) {
        handleFirestoreError(error, OperationType.DELETE, `admins/${adminUid}`);
      } finally {
        setBusyId(null);
      }
    },
    [user, isAdmin, lang, showToast],
  );

  const initializeProjectCollections = useCallback(async () => {
    if (!user || !isAdmin) return;
    setBusyId('init_db');
    try {
      const batch = writeBatch(db);
      // 1. Register current admin in `admins` collection
      batch.set(doc(db, 'admins', user.uid), {
        uid: user.uid,
        email: sanitizeText(user.email || 'frofficialbd1@gmail.com', 120),
        displayName: sanitizeText(user.displayName || 'Super Admin', 100),
        addedBy: user.uid,
        createdAt: serverTimestamp(),
      });

      // 2. Seed starter biodatas (6 profiles + isolated private contacts)
      const starterProfiles = SAMPLE_PROFILES.slice(0, 6);
      for (const sample of starterProfiles) {
        const { id, isCatalog: _isCatalog, ...profileFields } = sample;
        batch.set(doc(db, 'profiles', id), {
          ...profileFields,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        const contact = SAMPLE_PRIVATE_CONTACTS[id];
        if (contact) {
          batch.set(doc(db, 'profiles', id, 'private', 'contact'), {
            ...contact,
            updatedAt: serverTimestamp(),
          });
        }
      }

      await batch.commit();
      await Promise.all([loadAll(), refreshDirectory()]);
      showToast(
        'success',
        lang === 'bn'
          ? 'bdlifepartner ফায়ারবেস ডেটাবেসে কালেকশন ও প্রাথমিক বায়োডাটা সফলভাবে সেটআপ হয়েছে!'
          : 'Starter collections & biodatas initialized in bdlifepartner Firestore!',
      );
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'bdlifepartner_init');
    } finally {
      setBusyId(null);
    }
  }, [user, isAdmin, loadAll, refreshDirectory, lang, showToast]);

  return {
    loading,
    busyId,
    adminProfiles,
    users,
    orders,
    assistedRequests,
    reports,
    admins,
    loadAll,
    initializeProjectCollections,
    toggleProfileField,
    deleteProfileRecord,
    fetchPrivateContact,
    updateUserMembership,
    updateOrderStatus,
    updateAssistedStatus,
    updateReportStatus,
    deleteReport,
    grantAdminRole,
    revokeAdminRole,
  };
}
