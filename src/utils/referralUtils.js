'use client'
import { useState, useEffect } from 'react'
import { 
  collection, 
  query, 
  where, 
  getDocs, 
  updateDoc, 
  doc,
  serverTimestamp,
  addDoc
} from 'firebase/firestore'
import { db, auth } from '@/config/firebase'
import { onAuthStateChanged } from 'firebase/auth'

// =============== Utility Functions ===============

export const calculateTier = (totalReferrals) => {
  if (totalReferrals >= 31) return { name: 'Platinum', nextRequired: 0 }
  if (totalReferrals >= 16) return { name: 'Gold', nextRequired: 31 - totalReferrals }
  if (totalReferrals >= 6) return { name: 'Silver', nextRequired: 16 - totalReferrals }
  return { name: 'Bronze', nextRequired: 6 - totalReferrals }
}

export const calculateLevel = (totalReferrals) => {
  return Math.floor(totalReferrals / 5) + 1
}

export const generateReferralCode = (studentId = null) => {
  if (studentId) {
    return `REF${studentId.substring(0, 4)}${Date.now().toString(36).toUpperCase().substring(0, 4)}`
  }
  const timestamp = Date.now().toString(36).toUpperCase()
  const random = Math.random().toString(36).substring(2, 6).toUpperCase()
  return `REF${timestamp}${random}`
}

export const getTierConfig = () => [
  { 
    name: 'Bronze', 
    referrals: '0-5', 
    reward: '₹100', 
    color: '#F97316',
    gradient: 'from-orange-500 to-orange-600',
    min: 0,
    max: 5
  },
  { 
    name: 'Silver', 
    referrals: '6-15', 
    reward: '₹150', 
    color: '#9CA3AF',
    gradient: 'from-gray-400 to-gray-500',
    min: 6,
    max: 15
  },
  { 
    name: 'Gold', 
    referrals: '16-30', 
    reward: '₹200', 
    color: '#EAB308',
    gradient: 'from-yellow-500 to-yellow-600',
    min: 16,
    max: 30
  },
  { 
    name: 'Platinum', 
    referrals: '31+', 
    reward: '₹300', 
    color: '#8B5CF6',
    gradient: 'from-purple-500 to-purple-600',
    min: 31,
    max: 999
  }
]

export const getShareMessage = (referralCode, referralLink) => {
  return `🎓 Join me on StudyHub - The Ultimate Study Platform for Class 6-12!

✨ Get instant access to:
📚 Comprehensive Study Materials
🎥 Live Interactive Classes
🧠 AI-Powered Smart Quizzes
🏆 Achievements & Progress Tracking
💰 Refer & Earn Rewards

🎁 Use my referral code: ${referralCode}
👉 Join here: ${referralLink}

Let's learn together! 🚀`
}

// =============== Social Share Functions ===============

export const shareOnWhatsApp = (message) => {
  const encodedMessage = encodeURIComponent(message)
  window.open(`https://wa.me/?text=${encodedMessage}`, '_blank')
}

export const shareOnEmail = (referralCode, referralLink) => {
  const subject = encodeURIComponent('Join StudyHub with me!')
  const body = encodeURIComponent(getShareMessage(referralCode, referralLink))
  window.open(`mailto:?subject=${subject}&body=${body}`, '_blank')
}

export const shareOnSMS = (message) => {
  const encodedMessage = encodeURIComponent(message)
  window.open(`sms:?body=${encodedMessage}`, '_blank')
}

export const shareOnTelegram = (message) => {
  const encodedMessage = encodeURIComponent(message)
  window.open(`https://t.me/share/url?text=${encodedMessage}`, '_blank')
}

export const shareOnTwitter = (referralCode, referralLink) => {
  const text = encodeURIComponent(`🎓 Join me on StudyHub! Use code ${referralCode} to get started!`)
  window.open(`https://twitter.com/intent/tweet?text=${text}&url=${referralLink}`, '_blank')
}

export const shareOnFacebook = (referralLink) => {
  window.open(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(referralLink)}`, '_blank')
}

export const shareOnLinkedIn = (referralLink) => {
  window.open(`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(referralLink)}`, '_blank')
}

// =============== Copy to Clipboard Function ===============

export const copyToClipboard = async (text, onSuccess, onError) => {
  try {
    await navigator.clipboard.writeText(text)
    console.log('✅ Copied to clipboard:', text)
    if (onSuccess) onSuccess()
  } catch (error) {
    console.error('❌ Clipboard API failed, trying fallback:', error)
    
    // Fallback method for mobile devices
    const textArea = document.createElement('textarea')
    textArea.value = text
    textArea.style.position = 'fixed'
    textArea.style.left = '-999999px'
    textArea.style.top = '0'
    document.body.appendChild(textArea)
    textArea.focus()
    textArea.select()
    
    try {
      const successful = document.execCommand('copy')
      if (successful) {
        console.log('✅ Copied using fallback method')
        if (onSuccess) onSuccess()
      } else {
        throw new Error('execCommand failed')
      }
    } catch (err) {
      console.error('❌ Fallback copy failed:', err)
      if (onError) onError(text)
    } finally {
      document.body.removeChild(textArea)
    }
  }
}

// =============== Firebase Data Fetching (UPDATED - FIXED) ===============

export const fetchUserReferralData = async (userId) => {
  try {
    console.log('🔍 Fetching user referral data for:', userId)
    
    // Fetch user document
    const usersRef = collection(db, 'users')
    const userQuery = query(usersRef, where('uid', '==', userId))
    const userSnapshot = await getDocs(userQuery)
    
    if (userSnapshot.empty) {
      throw new Error('User document not found')
    }
    
    const userDoc = userSnapshot.docs[0]
    const userData = userDoc.data()
    console.log('✅ User data fetched:', userData)
    
    // Get or generate referral code
    let referralCode = userData.referralCode
    
    // ✅ Base URL detection
    const baseUrl = typeof window !== 'undefined' 
      ? window.location.origin 
      : 'http://localhost:3000'
    
    if (!referralCode) {
      console.log('🔄 Generating new referral code...')
      referralCode = generateReferralCode(userData.studentId)
      
      const referralLink = `${baseUrl}/login?ref=${referralCode}`
      
      console.log('🔗 Generated NEW referral link:', referralLink)
      
      await updateDoc(doc(db, 'users', userDoc.id), {
        referralCode: referralCode,
        referralLink: referralLink,
        updatedAt: serverTimestamp()
      })
      
      console.log('✅ Referral code generated and saved:', referralCode)
      
      return {
        userDoc: userDoc,
        userData: userData,
        referralCode: referralCode,
        referralLink: referralLink
      }
    }
    
    // ✅ CHECK IF OLD LINK EXISTS (with /signup)
    if (userData.referralLink && userData.referralLink.includes('/signup')) {
      console.log('⚠️ OLD LINK DETECTED! Updating to /login...')
      
      // Fix the link to use /login
      const fixedLink = userData.referralLink.replace('/signup', '/login')
      
      // Update in database
      await updateDoc(doc(db, 'users', userDoc.id), {
        referralLink: fixedLink,
        updatedAt: serverTimestamp()
      })
      
      console.log('✅ Link updated from /signup to /login:', fixedLink)
      
      return {
        userDoc: userDoc,
        userData: userData,
        referralCode: referralCode,
        referralLink: fixedLink
      }
    }
    
    // ✅ If link doesn't exist at all, create new one
    if (!userData.referralLink) {
      const newLink = `${baseUrl}/login?ref=${referralCode}`
      
      await updateDoc(doc(db, 'users', userDoc.id), {
        referralLink: newLink,
        updatedAt: serverTimestamp()
      })
      
      console.log('✅ New link created:', newLink)
      
      return {
        userDoc: userDoc,
        userData: userData,
        referralCode: referralCode,
        referralLink: newLink
      }
    }
    
    // ✅ Return existing correct link
    return {
      userDoc: userDoc,
      userData: userData,
      referralCode: referralCode,
      referralLink: userData.referralLink
    }
    
  } catch (error) {
    console.error('❌ Error fetching user referral data:', error)
    throw error
  }
}

export const fetchReferralStats = async (userId) => {
  try {
    console.log('🔍 Fetching referral statistics for:', userId)
    
    const referralsRef = collection(db, 'referrals')
    const refQuery = query(referralsRef, where('referrerId', '==', userId))
    const refSnapshot = await getDocs(refQuery)
    
    console.log(`✅ Found ${refSnapshot.docs.length} referrals`)
    
    const allReferrals = refSnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    }))
    
    const completed = allReferrals.filter(ref => ref.status === 'completed')
    const pending = allReferrals.filter(ref => ref.status === 'pending')
    
    const totalEarnings = completed.reduce((sum, ref) => sum + (ref.amount || 0), 0)
    const totalRefs = allReferrals.length
    
    const tierInfo = calculateTier(totalRefs)
    const level = calculateLevel(totalRefs)
    
    const stats = {
      totalReferrals: totalRefs,
      earnings: totalEarnings,
      pending: pending.length,
      completed: completed.length,
      tier: tierInfo.name,
      level: level,
      nextTierReferrals: tierInfo.nextRequired,
      allReferrals: allReferrals
    }
    
    console.log('✅ Statistics calculated:', stats)
    
    return stats
    
  } catch (error) {
    console.error('❌ Error fetching referral stats:', error)
    throw error
  }
}

export const fetchRecentReferrals = async (allReferrals, limit = 10) => {
  try {
    console.log('🔍 Processing recent referrals...')
    
    const sortedReferrals = allReferrals
      .sort((a, b) => {
        const timeA = a.createdAt?.seconds || 0
        const timeB = b.createdAt?.seconds || 0
        return timeB - timeA
      })
      .slice(0, limit)
    
    const recentWithDetails = await Promise.all(
      sortedReferrals.map(async (refData) => {
        let referredUserName = refData.referredUserName || 'New User'
        
        if (refData.referredUserId && !refData.referredUserName) {
          try {
            const referredUserRef = collection(db, 'users')
            const referredUserQuery = query(referredUserRef, where('uid', '==', refData.referredUserId))
            const referredUserSnapshot = await getDocs(referredUserQuery)
            
            if (!referredUserSnapshot.empty) {
              const referredUserData = referredUserSnapshot.docs[0].data()
              referredUserName = referredUserData.fullName || referredUserData.displayName || 'New User'
            }
          } catch (error) {
            console.error('Error fetching referred user:', error)
          }
        }
        
        return {
          ...refData,
          referredUserName
        }
      })
    )
    
    console.log('✅ Recent referrals processed:', recentWithDetails.length)
    return recentWithDetails
    
  } catch (error) {
    console.error('❌ Error processing recent referrals:', error)
    return []
  }
}

export const fetchLeaderboardData = async (limit = 10) => {
  try {
    console.log('🔍 Fetching leaderboard data...')
    
    const usersRef = collection(db, 'users')
    const usersSnapshot = await getDocs(usersRef)
    
    const usersWithReferrals = await Promise.all(
      usersSnapshot.docs.map(async (userDoc) => {
        const userData = userDoc.data()
        
        const referralsRef = collection(db, 'referrals')
        const refQuery = query(referralsRef, where('referrerId', '==', userData.uid))
        const refSnapshot = await getDocs(refQuery)
        
        const completed = refSnapshot.docs.filter(doc => doc.data().status === 'completed')
        const totalEarnings = completed.reduce((sum, doc) => sum + (doc.data().amount || 0), 0)
        
        return {
          name: userData.fullName || userData.displayName || 'User',
          referrals: refSnapshot.docs.length,
          earnings: totalEarnings,
          tier: calculateTier(refSnapshot.docs.length).name
        }
      })
    )
    
    const leaderboard = usersWithReferrals
      .filter(user => user.referrals > 0)
      .sort((a, b) => b.referrals - a.referrals)
      .slice(0, limit)
    
    console.log('✅ Leaderboard data fetched:', leaderboard.length, 'users')
    return leaderboard
    
  } catch (error) {
    console.error('❌ Error fetching leaderboard:', error)
    return []
  }
}

export const fetchWalletBalance = async (userId) => {
  try {
    console.log('🔍 Fetching wallet balance for:', userId)
    
    const usersRef = collection(db, 'users')
    const userQuery = query(usersRef, where('uid', '==', userId))
    const userSnapshot = await getDocs(userQuery)
    
    if (userSnapshot.empty) {
      return { balance: 0, totalEarned: 0, totalRedeemed: 0 }
    }
    
    const userData = userSnapshot.docs[0].data()
    
    return {
      balance: userData.walletPoints || 0,
      totalEarned: userData.totalEarnings || 0,
      totalRedeemed: userData.totalRedeemed || 0
    }
    
  } catch (error) {
    console.error('❌ Error fetching wallet balance:', error)
    return { balance: 0, totalEarned: 0, totalRedeemed: 0 }
  }
}

export const redeemReward = async (userId, amount, method) => {
  try {
    console.log('💰 Processing redemption request:', { userId, amount, method })
    
    const usersRef = collection(db, 'users')
    const userQuery = query(usersRef, where('uid', '==', userId))
    const userSnapshot = await getDocs(userQuery)
    
    if (userSnapshot.empty) {
      throw new Error('User not found')
    }
    
    const userDoc = userSnapshot.docs[0]
    const userData = userDoc.data()
    const currentBalance = userData.walletPoints || 0
    
    if (currentBalance < amount) {
      throw new Error('Insufficient balance')
    }
    
    const newBalance = currentBalance - amount
    const totalRedeemed = (userData.totalRedeemed || 0) + amount
    
    await updateDoc(doc(db, 'users', userDoc.id), {
      walletPoints: newBalance,
      totalRedeemed: totalRedeemed,
      lastRedemptionAt: serverTimestamp(),
      updatedAt: serverTimestamp()
    })
    
    const redemptionsRef = collection(db, 'redemptions')
    await addDoc(redemptionsRef, {
      userId: userId,
      amount: amount,
      method: method,
      status: 'pending',
      createdAt: serverTimestamp()
    })
    
    console.log('✅ Redemption processed successfully')
    
    return {
      success: true,
      newBalance: newBalance,
      message: `Successfully redeemed ₹${amount} via ${method}`
    }
    
  } catch (error) {
    console.error('❌ Error processing redemption:', error)
    throw error
  }
}

export const getConversionRate = (stats) => {
  if (stats.totalReferrals === 0) return 0
  return ((stats.completed / stats.totalReferrals) * 100).toFixed(1)
}

export const getTotalPotentialEarnings = (stats, tierConfig) => {
  const currentTier = tierConfig.find(t => t.name === stats.tier)
  if (!currentTier) return 0
  
  const reward = parseInt(currentTier.reward.replace('₹', ''))
  return stats.totalReferrals * reward
}

export const getNextMilestone = (stats) => {
  const milestones = [
    { referrals: 5, reward: 'Bronze Badge', icon: '🥉' },
    { referrals: 10, reward: '₹500 Bonus', icon: '💰' },
    { referrals: 15, reward: 'Silver Badge', icon: '🥈' },
    { referrals: 25, reward: '₹1000 Bonus', icon: '💎' },
    { referrals: 30, reward: 'Gold Badge', icon: '🥇' },
    { referrals: 50, reward: 'Premium Access', icon: '👑' }
  ]
  
  return milestones.find(m => m.referrals > stats.totalReferrals) || null
}

export const sendReferralNotification = async (userId, message) => {
  try {
    const notificationsRef = collection(db, 'notifications')
    await addDoc(notificationsRef, {
      userId: userId,
      message: message,
      type: 'referral',
      read: false,
      createdAt: serverTimestamp()
    })
    console.log('✅ Notification sent:', message)
  } catch (error) {
    console.error('❌ Error sending notification:', error)
  }
}

// =============== Custom Hook for Referral Logic ===============

export const useReferralLogic = () => {
  const [currentUser, setCurrentUser] = useState(null)
  const [userData, setUserData] = useState(null)
  const [referralCode, setReferralCode] = useState('LOADING...')
  const [referralLink, setReferralLink] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [stats, setStats] = useState({
    totalReferrals: 0,
    earnings: 0,
    pending: 0,
    completed: 0,
    tier: 'Bronze',
    level: 1,
    nextTierReferrals: 6
  })
  const [recentReferrals, setRecentReferrals] = useState([])
  const [leaderboard, setLeaderboard] = useState([])
  const [walletBalance, setWalletBalance] = useState(0)
  const [copied, setCopied] = useState(false)
  const [activeTab, setActiveTab] = useState('overview')

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (user) {
        console.log('✅ Firebase Auth user found:', user.uid)
        setCurrentUser(user)
      } else {
        console.log('❌ No Firebase Auth user')
        setError('Please login to view referral data')
        setLoading(false)
      }
    })

    return () => unsubscribe()
  }, [])

  useEffect(() => {
    if (!currentUser) return

    const fetchAllData = async () => {
      try {
        console.log('🔄 Loading all referral data...')
        
        const userResult = await fetchUserReferralData(currentUser.uid)
        setUserData(userResult.userData)
        setReferralCode(userResult.referralCode)
        setReferralLink(userResult.referralLink)
        
        console.log('📋 Referral Code:', userResult.referralCode)
        console.log('🔗 Referral Link:', userResult.referralLink)
        
        const statsResult = await fetchReferralStats(currentUser.uid)
        setStats(statsResult)
        
        const recentResult = await fetchRecentReferrals(statsResult.allReferrals, 10)
        setRecentReferrals(recentResult)
        
        const walletData = await fetchWalletBalance(currentUser.uid)
        setWalletBalance(walletData.balance)
        
        setLoading(false)
        console.log('✅ All referral data loaded successfully')
        
      } catch (err) {
        console.error('❌ Error loading referral data:', err)
        setError('Failed to load referral data. Please try again.')
        setLoading(false)
      }
    }

    fetchAllData()
  }, [currentUser])

  const handleCopy = (text = null) => {
    const textToCopy = text || referralLink
    
    copyToClipboard(
      textToCopy,
      () => {
        setCopied(true)
        setTimeout(() => setCopied(false), 2000)
      },
      (fallbackText) => {
        alert('Your referral link: ' + fallbackText)
      }
    )
  }

  const handleShare = (platform) => {
    const message = getShareMessage(referralCode, referralLink)
    
    switch (platform) {
      case 'whatsapp':
        shareOnWhatsApp(message)
        break
      case 'email':
        shareOnEmail(referralCode, referralLink)
        break
      case 'sms':
        shareOnSMS(message)
        break
      case 'telegram':
        shareOnTelegram(message)
        break
      case 'twitter':
        shareOnTwitter(referralCode, referralLink)
        break
      case 'facebook':
        shareOnFacebook(referralLink)
        break
      case 'linkedin':
        shareOnLinkedIn(referralLink)
        break
      default:
        console.log('Unknown platform:', platform)
    }
    
    console.log(`📤 Shared on ${platform}`)
  }

  const refreshData = () => {
    setLoading(true)
    setError(null)
    window.location.reload()
  }

  const getAnalytics = () => {
    const tierConfig = getTierConfig()
    return {
      conversionRate: getConversionRate(stats),
      potentialEarnings: getTotalPotentialEarnings(stats, tierConfig),
      nextMilestone: getNextMilestone(stats)
    }
  }

  return {
    currentUser,
    userData,
    referralCode,
    referralLink,
    loading,
    error,
    stats,
    recentReferrals,
    leaderboard,
    walletBalance,
    copied,
    activeTab,
    setActiveTab,
    handleCopy,
    handleShare,
    refreshData,
    getAnalytics
  }
}

export default {
  calculateTier,
  calculateLevel,
  generateReferralCode,
  getTierConfig,
  getShareMessage,
  shareOnWhatsApp,
  shareOnEmail,
  shareOnSMS,
  shareOnTelegram,
  shareOnTwitter,
  shareOnFacebook,
  shareOnLinkedIn,
  copyToClipboard,
  fetchUserReferralData,
  fetchReferralStats,
  fetchRecentReferrals,
  fetchLeaderboardData,
  fetchWalletBalance,
  redeemReward,
  getConversionRate,
  getTotalPotentialEarnings,
  getNextMilestone,
  sendReferralNotification,
  useReferralLogic
}
