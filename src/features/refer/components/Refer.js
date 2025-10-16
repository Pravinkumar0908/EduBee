'use client'
import { 
  Copy, 
  Check, 
  Users, 
  Gift, 
  TrendingUp, 
  Share2, 
  DollarSign, 
  ArrowLeft, 
  Crown,
  Award, 
  MessageCircle, 
  Mail, 
  Phone,
  ChevronRight, 
  Clock, 
  Trophy,
  ExternalLink, 
  RefreshCw,
  AlertCircle,
  Send,
  Sparkles,
  Target,
  Zap
} from 'lucide-react'
import { useReferralLogic, getTierConfig } from '@/utils/referralUtils'
import Image from 'next/image'

export default function Refer({ onBack }) {
  const {
    userData,
    referralCode,
    referralLink,
    loading,
    error,
    stats,
    recentReferrals,
    walletBalance,
    copied,
    activeTab,
    setActiveTab,
    handleCopy,
    handleShare,
    refreshData,
    getAnalytics
  } = useReferralLogic()

  const tiers = getTierConfig()
  const analytics = loading ? null : getAnalytics()

  // Loading State
  if (loading) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center p-4">
        <div className="text-center">
          <div className="relative w-20 h-20 mx-auto mb-4">
            <div className="absolute inset-0 border-4 border-orange-200 rounded-full"></div>
            <div className="absolute inset-0 border-4 border-orange-500 rounded-full border-t-transparent animate-spin"></div>
          </div>
          <p className="text-gray-800 text-lg font-bold">Loading...</p>
        </div>
      </div>
    )
  }

  // Error State
  if (error) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center p-4">
        <div className="text-center max-w-md bg-orange-50 rounded-2xl p-6 border border-orange-200">
          <div className="w-16 h-16 bg-orange-100 rounded-full flex items-center justify-center mx-auto mb-3">
            <AlertCircle className="w-8 h-8 text-orange-600" />
          </div>
          <h2 className="text-xl font-bold text-gray-900 mb-2">Error</h2>
          <p className="text-gray-600 text-sm mb-4">{error}</p>
          <button
            onClick={refreshData}
            className="bg-orange-500 text-white px-6 py-2 rounded-lg font-semibold inline-flex items-center gap-2"
          >
            <RefreshCw className="w-4 h-4" />
            Retry
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-white pb-20">
      {/* Header - Android Style */}
      <div className="bg-orange-500 text-white px-1 py-1  top-0 z-50 shadow-md">
        <div className="flex items-center justify-between max-w-md mx-auto">
          <div className="flex items-center gap-3">
            <button
              onClick={onBack}
              className="p-2 hover:bg-orange-600 rounded-lg transition-colors active:bg-orange-700"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <h1 className="text-lg font-bold">Referral Program</h1>
          </div>
          <button
            onClick={refreshData}
            className="p-2 hover:bg-orange-600 rounded-lg transition-colors active:bg-orange-700"
          >
            <RefreshCw className="w-5 h-5" />
          </button>
        </div>
      </div>

      <div className="max-w-6xl mx-auto p-1 min-h-screen">
        
        {/* Hero Image Section with Faded Edges */}
        <div className=" rounded-2xl mb-4 overflow-hidden">
          {/* Image with fade effect */}
          <div className="relative h-64">
            <Image 
              src="https://res.cloudinary.com/dg4p2tzyb/image/upload/v1760545502/aprfolamjgfaqckvwlce.png"
              alt="Referral Program"
              fill
              className="object-contain"
              priority
              unoptimized
            />
            {/* Fade overlay on all sides */}
            <div className="absolute inset-0 pointer-events-none">
              {/* Top fade */}
              <div className="absolute top-0 left-0 right-0 h-16 bg-gradient-to-b from-white to-transparent"></div>
              {/* Bottom fade */}
              <div className="absolute bottom-0 left-0 right-0 h-16 bg-gradient-to-t from-white to-transparent"></div>
              {/* Left fade */}
              <div className="absolute top-0 bottom-0 left-0 w-8 bg-gradient-to-r from-white to-transparent"></div>
              {/* Right fade */}
              <div className="absolute top-0 bottom-0 right-0 w-8 bg-gradient-to-l from-white to-transparent"></div>
            </div>
          </div>
          
          {/* Text overlay at bottom */}
          <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/70 via-black/40 to-transparent p-4 text-white">

          </div>
        </div>

        {/* Referral Code Card - Android Material Style */}
        <div className="bg-white border border-gray-200 rounded-2xl p-5 mb-4 shadow-sm">
          <div className="flex items-center gap-2 mb-3">
            <div className="w-8 h-8 bg-orange-100 rounded-lg flex items-center justify-center">
              <Gift className="w-4 h-4 text-orange-600" />
            </div>
            <h3 className="text-sm font-bold text-gray-900">Your Referral Code</h3>
          </div>
          
          <div className="bg-orange-50 rounded-xl p-4 mb-3 border border-orange-200">
            <div className="flex items-center justify-between">
              <p className="text-3xl font-black text-orange-600 tracking-widest">
                {referralCode}
              </p>
              <button
                onClick={() => handleCopy(referralCode)}
                className="p-3 bg-orange-500 text-white rounded-xl active:bg-orange-600 transition-colors shadow-md"
              >
                {copied ? <Check className="w-5 h-5" /> : <Copy className="w-5 h-5" />}
              </button>
            </div>
          </div>

          {copied && (
            <div className="bg-green-50 border border-green-200 rounded-lg p-2 flex items-center gap-2 mb-3">
              <Check className="w-4 h-4 text-green-600" />
              <p className="text-sm text-green-700 font-medium">Copied!</p>
            </div>
          )}

          <div className="border-t border-gray-200 pt-3">
            <p className="text-xs text-gray-600 mb-2 font-medium">Referral Link:</p>
            <div className="flex gap-2">
              <input
                type="text"
                value={referralLink}
                readOnly
                className="flex-1 bg-gray-50 text-gray-700 px-3 py-2 rounded-lg border border-gray-300 text-xs font-mono"
                onClick={(e) => e.target.select()}
              />
              <button
                onClick={() => handleCopy()}
                className="bg-orange-500 text-white px-4 rounded-lg font-semibold text-sm active:bg-orange-600 transition-colors"
              >
                Copy
              </button>
            </div>
          </div>
        </div>

        {/* Stats Grid - Android Cards */}
        <div className="grid grid-cols-2 gap-3 mb-4">
          <div className="bg-white border border-gray-200 rounded-xl p-4 shadow-sm">
            <div className="w-10 h-10 bg-blue-50 rounded-lg flex items-center justify-center mb-2">
              <Users className="w-5 h-5 text-blue-600" />
            </div>
            <p className="text-2xl font-black text-gray-900">{stats.totalReferrals}</p>
            <p className="text-xs text-gray-600 font-medium">Total Referrals</p>
          </div>

          <div className="bg-white border border-gray-200 rounded-xl p-4 shadow-sm">
            <div className="w-10 h-10 bg-green-50 rounded-lg flex items-center justify-center mb-2">
              <DollarSign className="w-5 h-5 text-green-600" />
            </div>
            <p className="text-2xl font-black text-gray-900">₹{stats.earnings}</p>
            <p className="text-xs text-gray-600 font-medium">Total Earned</p>
          </div>

          <div className="bg-white border border-gray-200 rounded-xl p-4 shadow-sm">
            <div className="w-10 h-10 bg-yellow-50 rounded-lg flex items-center justify-center mb-2">
              <Clock className="w-5 h-5 text-yellow-600" />
            </div>
            <p className="text-2xl font-black text-gray-900">{stats.pending}</p>
            <p className="text-xs text-gray-600 font-medium">Pending</p>
          </div>

          <div className="bg-white border border-gray-200 rounded-xl p-4 shadow-sm">
            <div className="w-10 h-10 bg-purple-50 rounded-lg flex items-center justify-center mb-2">
              <Trophy className="w-5 h-5 text-purple-600" />
            </div>
            <p className="text-2xl font-black text-gray-900">{stats.completed}</p>
            <p className="text-xs text-gray-600 font-medium">Successful</p>
          </div>
        </div>

        {/* Current Tier Card */}
        <div className="bg-gradient-to-br from-orange-500 to-orange-600 rounded-2xl p-4 mb-4 text-white shadow-lg">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center">
                <Crown className="w-6 h-6" />
              </div>
              <div>
                <p className="text-xs opacity-90">Current Tier</p>
                <p className="text-xl font-black">{stats.tier}</p>
              </div>
            </div>
            <div className="text-right">
              <p className="text-xs opacity-90">Level</p>
              <p className="text-2xl font-black">{stats.level}</p>
            </div>
          </div>
          
          {stats.nextTierReferrals > 0 && (
            <>
              <div className="bg-white/20 rounded-full h-2 overflow-hidden mb-2">
                <div
                  className="bg-white h-full rounded-full transition-all duration-500"
                  style={{
                    width: `${Math.min((stats.totalReferrals / (stats.tier === 'Bronze' ? 6 : stats.tier === 'Silver' ? 16 : stats.tier === 'Gold' ? 31 : 100)) * 100, 100)}%`
                  }}
                ></div>
              </div>
              <p className="text-xs text-white/90 text-center">
                {stats.nextTierReferrals} more referrals to next tier
              </p>
            </>
          )}
        </div>

        {/* Share Buttons - Android Style */}
        <div className="bg-white border border-gray-200 rounded-2xl p-4 mb-4 shadow-sm">
          <h3 className="text-sm font-bold text-gray-900 mb-3 flex items-center gap-2">
            <Share2 className="w-4 h-4 text-orange-600" />
            Quick Share
          </h3>
          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={() => handleShare('whatsapp')}
              className="bg-green-500 text-white p-3 rounded-xl font-semibold text-sm flex items-center justify-center gap-2 active:bg-green-600 transition-colors shadow-sm"
            >
              <MessageCircle className="w-4 h-4" />
              WhatsApp
            </button>
            <button
              onClick={() => handleShare('telegram')}
              className="bg-blue-500 text-white p-3 rounded-xl font-semibold text-sm flex items-center justify-center gap-2 active:bg-blue-600 transition-colors shadow-sm"
            >
              <Send className="w-4 h-4" />
              Telegram
            </button>
            <button
              onClick={() => handleShare('email')}
              className="bg-gray-700 text-white p-3 rounded-xl font-semibold text-sm flex items-center justify-center gap-2 active:bg-gray-800 transition-colors shadow-sm"
            >
              <Mail className="w-4 h-4" />
              Email
            </button>
            <button
              onClick={() => handleShare('sms')}
              className="bg-purple-500 text-white p-3 rounded-xl font-semibold text-sm flex items-center justify-center gap-2 active:bg-purple-600 transition-colors shadow-sm"
            >
              <Phone className="w-4 h-4" />
              SMS
            </button>
          </div>
        </div>

        {/* How It Works - Android List Style */}
        <div className="bg-white border border-gray-200 rounded-2xl p-4 mb-4 shadow-sm">
          <h3 className="text-sm font-bold text-gray-900 mb-3 flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-orange-600" />
            How It Works
          </h3>
          <div className="space-y-3">
            <div className="flex gap-3">
              <div className="w-8 h-8 bg-orange-100 rounded-full flex items-center justify-center flex-shrink-0">
                <span className="text-orange-600 font-black text-sm">1</span>
              </div>
              <div>
                <p className="text-sm font-bold text-gray-900">Share Your Code</p>
                <p className="text-xs text-gray-600">Send your referral link to friends via WhatsApp, SMS or social media</p>
              </div>
            </div>
            <div className="flex gap-3">
              <div className="w-8 h-8 bg-orange-100 rounded-full flex items-center justify-center flex-shrink-0">
                <span className="text-orange-600 font-black text-sm">2</span>
              </div>
              <div>
                <p className="text-sm font-bold text-gray-900">Friend Signs Up</p>
                <p className="text-xs text-gray-600">They register using your code and complete their profile</p>
              </div>
            </div>
            <div className="flex gap-3">
              <div className="w-8 h-8 bg-orange-100 rounded-full flex items-center justify-center flex-shrink-0">
                <span className="text-orange-600 font-black text-sm">3</span>
              </div>
              <div>
                <p className="text-sm font-bold text-gray-900">Earn Rewards</p>
                <p className="text-xs text-gray-600">Get ₹100 instantly credited to your wallet</p>
              </div>
            </div>
          </div>
        </div>

        {/* Reward Tiers */}
        <div className="bg-white border border-gray-200 rounded-2xl p-4 mb-4 shadow-sm">
          <h3 className="text-sm font-bold text-gray-900 mb-3 flex items-center gap-2">
            <Trophy className="w-4 h-4 text-orange-600" />
            Reward Tiers
          </h3>
          <div className="space-y-2">
            {tiers.map((tier, index) => {
              const isCurrentTier = stats.tier === tier.name
              const colors = [
                { bg: 'bg-orange-50', text: 'text-orange-600', border: 'border-orange-200' },
                { bg: 'bg-gray-100', text: 'text-gray-600', border: 'border-gray-300' },
                { bg: 'bg-yellow-50', text: 'text-yellow-600', border: 'border-yellow-200' },
                { bg: 'bg-purple-50', text: 'text-purple-600', border: 'border-purple-200' }
              ]
              const color = colors[index]
              
              return (
                <div
                  key={index}
                  className={`${color.bg} border ${color.border} rounded-xl p-3 ${
                    isCurrentTier ? 'ring-2 ring-orange-500' : ''
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <p className={`text-sm font-bold ${color.text}`}>{tier.name}</p>
                      <p className="text-xs text-gray-600">{tier.referrals} referrals</p>
                    </div>
                    <div className="text-right">
                      <p className={`text-lg font-black ${color.text}`}>{tier.reward}</p>
                      <p className="text-xs text-gray-600">per referral</p>
                    </div>
                  </div>
                  {isCurrentTier && (
                    <div className="mt-2 bg-orange-500 text-white rounded-lg px-2 py-1 text-xs font-bold inline-flex items-center gap-1">
                      <Zap className="w-3 h-3" />
                      CURRENT TIER
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        </div>

        {/* Recent Referrals */}
        <div className="bg-white border border-gray-200 rounded-2xl p-4 shadow-sm">
          <h3 className="text-sm font-bold text-gray-900 mb-3 flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-orange-600" />
            Recent Referrals ({recentReferrals.length})
          </h3>
          
          {recentReferrals.length === 0 ? (
            <div className="text-center py-8">
              <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-3">
                <Users className="w-8 h-8 text-gray-400" />
              </div>
              <p className="text-sm text-gray-600 mb-1">No referrals yet</p>
              <p className="text-xs text-gray-500">Start sharing to see results here!</p>
            </div>
          ) : (
            <div className="space-y-2">
              {recentReferrals.slice(0, 5).map((referral, index) => (
                <div
                  key={index}
                  className="bg-gray-50 rounded-xl p-3 border border-gray-200"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-orange-500 rounded-full flex items-center justify-center text-white font-bold text-sm">
                        {(referral.referredUserName || 'N')[0].toUpperCase()}
                      </div>
                      <div>
                        <p className="text-sm font-bold text-gray-900">
                          {referral.referredUserName || 'New User'}
                        </p>
                        <p className="text-xs text-gray-500">
                          {referral.createdAt 
                            ? new Date(referral.createdAt.seconds * 1000).toLocaleDateString('en-IN', { 
                                day: 'numeric', 
                                month: 'short' 
                              })
                            : 'Recently'}
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-lg font-black text-green-600">
                        ₹{referral.amount || 100}
                      </p>
                      <span
                        className={`inline-block px-2 py-0.5 rounded-full text-xs font-bold ${
                          referral.status === 'completed'
                            ? 'bg-green-100 text-green-700'
                            : 'bg-yellow-100 text-yellow-700'
                        }`}
                      >
                        {referral.status || 'pending'}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Bottom CTA */}
        <div className="mt-4 bg-gradient-to-br from-orange-500 to-orange-600 rounded-2xl p-5 text-center text-white shadow-lg">
          <h3 className="text-xl font-black mb-2">Start Earning Today!</h3>
          <p className="text-sm text-white/90 mb-4">Unlimited referrals = Unlimited rewards</p>
          <button
            onClick={() => handleCopy()}
            className="bg-white text-orange-600 px-8 py-3 rounded-xl font-bold text-sm inline-flex items-center gap-2 shadow-md active:scale-95 transition-transform"
          >
            <span>Share Now</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

      </div>
    </div>
  )
}
