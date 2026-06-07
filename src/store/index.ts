import { create } from 'zustand';
import { immer } from 'zustand/middleware/immer';
import {
  GameState,
  Match,
  Player,
  Club,
  League,
  TransferListing,
  MatchEvent,
  Notification,
  WeeklyReport,
  Facility,
} from '@/types';
import { generateMockData } from '@/data/mockData';
import {
  simulateMatchMinute,
  finishMatch,
  distributeExp,
} from '@/engine/matchEngine';
import {
  listPlayerForTransfer,
  completeTransfer as doCompleteTransfer,
  calcPlayerValue,
} from '@/engine/transferEngine';
import {
  generateMissingFixtures,
  simulateEntireRound as doSimulateEntireRound,
} from '@/engine/leagueEngine';
import { generateId } from '@/utils/helpers';

interface GameActions {
  advanceMatch: (matchId: string) => { newEvents: MatchEvent[] };
  startAllLiveMatches: () => void;
  tickLiveMatches: () => { allNewEvents: MatchEvent[] };
  listPlayer: (playerId: string, askingPrice: number) => void;
  buyPlayer: (listingId: string, amount: number) => { success: boolean; message: string };
  updateClubInfo: (updates: Partial<Club>) => void;
  upgradeFacility: (facilityId: string) => { success: boolean; message: string };
  approveFacilityUpgrade: (facilityId: string) => { success: boolean; message: string };
  rejectFacilityUpgrade: (facilityId: string) => { success: boolean; message: string };
  trainPlayer: (playerId: string, focusSkill: keyof Player['skills']) => { success: boolean; message: string };
  addNotification: (n: Omit<Notification, 'id' | 'timestamp' | 'read'>) => void;
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
  generateWeeklyReport: () => WeeklyReport;
  getClubPlayers: (clubId: string) => Player[];
  getClubFacilities: (clubId: string) => Facility[];
  getClubStaff: (clubId: string) => { id: string; name: string; role: string; ability: number }[];
  getClubMatches: (clubId: string) => Match[];
  advanceWeek: () => void;
  generateNextRoundFixtures: (leagueId: string) => Match[];
  simulateEntireRound: (leagueId: string) => { completed: number };
}

const initialState: GameState = generateMockData();

export const useGameStore = create<GameState & GameActions>()(
  immer((set, get) => ({
    ...initialState,

    advanceMatch: (matchId) => {
      const state = get();
      const match = state.matches[matchId];
      if (!match || match.status === 'finished') return { newEvents: [] };

      let currentMatch = { ...match };
      if (currentMatch.status === 'scheduled') {
        currentMatch.status = 'live';
      }

      const { match: updated, events } = simulateMatchMinute(
        currentMatch,
        state.players,
        state.clubs,
        state.staff
      );

      if (updated.minute >= 90) {
        Object.assign(updated, finishMatch(updated));
        const updatedPlayers = distributeExp(updated, state.players, state.clubs);
        set((s) => {
          s.players = updatedPlayers;
        });

        const homeClub = state.clubs[updated.homeClubId];
        const awayClub = state.clubs[updated.awayClubId];
        get().addNotification({
          type: 'match',
          title: '比赛战报',
          message: `${homeClub.name} ${updated.homeScore} - ${updated.awayScore} ${awayClub.name}`,
        });

        const state2 = get();
        const leaguesList = Object.values(state2.leagues) as GameState['leagues'][string][];
        for (const league of leaguesList) {
          if (league.id === updated.leagueId) {
            const homeStanding = league.standings.find(s => s.clubId === updated.homeClubId);
            const awayStanding = league.standings.find(s => s.clubId === updated.awayClubId);
            if (homeStanding && awayStanding) {
              homeStanding.played += 1;
              awayStanding.played += 1;
              homeStanding.goalsFor += updated.homeScore;
              homeStanding.goalsAgainst += updated.awayScore;
              awayStanding.goalsFor += updated.awayScore;
              awayStanding.goalsAgainst += updated.homeScore;
              if (updated.homeScore > updated.awayScore) {
                homeStanding.won += 1;
                homeStanding.points += 3;
                homeStanding.form = [...homeStanding.form.slice(-4), 'W'];
                awayStanding.lost += 1;
                awayStanding.form = [...awayStanding.form.slice(-4), 'L'];
              } else if (updated.homeScore < updated.awayScore) {
                awayStanding.won += 1;
                awayStanding.points += 3;
                awayStanding.form = [...awayStanding.form.slice(-4), 'W'];
                homeStanding.lost += 1;
                homeStanding.form = [...homeStanding.form.slice(-4), 'L'];
              } else {
                homeStanding.drawn += 1;
                homeStanding.points += 1;
                awayStanding.drawn += 1;
                awayStanding.points += 1;
                homeStanding.form = [...homeStanding.form.slice(-4), 'D'];
                awayStanding.form = [...awayStanding.form.slice(-4), 'D'];
              }
            }
            league.standings.sort((a, b) => {
              if (b.points !== a.points) return b.points - a.points;
              const gdA = a.goalsFor - a.goalsAgainst;
              const gdB = b.goalsFor - b.goalsAgainst;
              if (gdB !== gdA) return gdB - gdA;
              return b.goalsFor - a.goalsFor;
            });
          }
        }
      }

      set((s) => {
        s.matches[matchId] = updated;
      });

      return { newEvents: events };
    },

    startAllLiveMatches: () => {
      set((s) => {
        for (const match of Object.values(s.matches) as Match[]) {
          if (match.status === 'scheduled') {
            match.status = 'live';
          }
        }
      });
    },

    tickLiveMatches: () => {
      const allNewEvents: MatchEvent[] = [];
      const state = get();
      const liveMatchIds = Object.values(state.matches)
        .filter(m => m.status === 'live')
        .map(m => m.id);
      
      for (const id of liveMatchIds) {
        const result = get().advanceMatch(id);
        allNewEvents.push(...result.newEvents);
      }
      return { allNewEvents };
    },

    listPlayer: (playerId, askingPrice) => {
      const state = get();
      const player = state.players[playerId];
      if (!player) return;
      const listing = listPlayerForTransfer(
        playerId,
        askingPrice,
        player.clubId,
        state.players,
        state.globalPlayerPrices,
        state.transferStormMultiplier,
        state.transferHistory
      );
      set((s) => {
        s.transferListings[listing.id] = listing;
      });
      get().addNotification({
        type: 'transfer',
        title: '挂牌成功',
        message: `${player.name} 已挂牌出售，标价 ${askingPrice} 万欧元`,
      });
    },

    buyPlayer: (listingId, amount) => {
      const state = get();
      const listing = state.transferListings[listingId];
      if (!listing) return { success: false, message: '挂牌不存在' };

      const buyerClub = state.clubs[state.currentClubId];
      if (!buyerClub) return { success: false, message: '俱乐部不存在' };
      if (buyerClub.funds < amount) return { success: false, message: '资金不足' };
      if (amount < listing.askingPrice) return { success: false, message: '出价低于要价' };

      const result = doCompleteTransfer(
        listing,
        state.currentClubId,
        amount,
        state.players,
        state.clubs
      );

      if (!result.success) return { success: false, message: '转会失败' };

      let stormShocksMsg = '';
      set((s) => {
        s.players = result.updatedPlayers;
        s.clubs = result.updatedClubs;
        delete s.transferListings[listingId];
        if (result.history) {
          s.transferHistory.unshift(result.history);
          s.globalPlayerPrices.unshift({
            position: state.players[listing.playerId]?.position || 'ST',
            age: state.players[listing.playerId]?.age || 25,
            avgPrice: result.history.price,
            date: Date.now(),
          });
          if (s.globalPlayerPrices.length > 200) {
            s.globalPlayerPrices = s.globalPlayerPrices.slice(0, 200);
          }
        }
        if (result.triggeredStorm) {
          s.transferStormActive = true;
          s.transferStormMultiplier = 1 + (Math.random() * 0.3 - 0.15);
          if (result.stormClubFundShocks) {
            const shocks = Object.entries(result.stormClubFundShocks)
              .filter(([_, pct]) => Math.abs(pct) > 0.03)
              .slice(0, 3);
            if (shocks.length > 0) {
              const clubNames = shocks
                .map(([cid, pct]) => `${s.clubs[cid]?.name || cid.slice(0, 4)}${pct >= 0 ? '+' : ''}${(pct * 100).toFixed(1)}%`)
                .join('、');
              stormShocksMsg = ` 受影响俱乐部：${clubNames}`;
            }
          }
        }
      });

      const playerName = state.players[listing.playerId]?.name || '球员';
      get().addNotification({
        type: 'transfer',
        title: '转会完成',
        message: `以 ${amount} 万欧元签下 ${playerName}`,
      });

      if (result.triggeredStorm) {
        get().addNotification({
          type: 'storm',
          title: '⚡ 转会风暴！',
          message: `${playerName} 天价转会震撼市场！全球球员身价与俱乐部资金剧烈波动...${stormShocksMsg}`,
        });
      }

      return { success: true, message: '转会成功' };
    },

    updateClubInfo: (updates) => {
      set((s) => {
        Object.assign(s.clubs[s.currentClubId], updates);
      });
    },

    upgradeFacility: (facilityId) => {
      const state = get();
      const facility = state.facilities[facilityId];
      if (!facility) return { success: false, message: '设施不存在' };
      if (facility.upgradeQueue) return { success: false, message: '已在升级中' };
      if (facility.level >= 10) return { success: false, message: '已满级' };

      const baseCost = facility.type === 'stadium' ? 500 : facility.type === 'trainingGround' ? 200 : 150;
      const cost = Math.floor(baseCost * Math.pow(1.6, facility.level));
      const club = state.clubs[state.currentClubId];
      if (!club) return { success: false, message: '俱乐部不存在' };

      const threshold = club.funds * 0.3;
      const needsBoardApproval = cost > threshold || facility.level >= 7;

      if (needsBoardApproval && club.boardSatisfaction < 40) {
        return { success: false, message: '董事会满意度过低，无法申请升级' };
      }

      if (needsBoardApproval) {
        set((s) => {
          s.facilities[facilityId].upgradeQueue = {
            targetLevel: facility.level + 1,
            cost,
            boardApproved: false,
            daysRemaining: facility.level + 1,
          };
        });
        get().addNotification({
          type: 'board',
          title: '升级申请已提交',
          message: `${facility.name} 升级至 ${facility.level + 1} 级（需 ${cost} 万欧元），等待董事会审批...`,
        });
        return { success: true, message: '申请已提交，等待董事会审批' };
      }

      if (club.funds < cost) return { success: false, message: '资金不足' };

      set((s) => {
        s.facilities[facilityId].upgradeQueue = {
          targetLevel: facility.level + 1,
          cost,
          boardApproved: true,
          daysRemaining: facility.level + 1,
        };
        s.clubs[s.currentClubId].funds -= cost;
      });
      get().addNotification({
        type: 'board',
        title: '升级已启动',
        message: `${facility.name} 升级至 ${facility.level + 1} 级，花费 ${cost} 万欧元`,
      });
      return { success: true, message: '升级成功' };
    },

    approveFacilityUpgrade: (facilityId) => {
      const state = get();
      const facility = state.facilities[facilityId];
      if (!facility || !facility.upgradeQueue) {
        return { success: false, message: '没有待审批的升级申请' };
      }
      if (facility.upgradeQueue.boardApproved) {
        return { success: false, message: '已经审批通过' };
      }
      const cost = facility.upgradeQueue.cost;
      const club = state.clubs[state.currentClubId];
      if (!club || club.funds < cost) {
        return { success: false, message: '资金不足，无法执行升级' };
      }
      set((s) => {
        const f = s.facilities[facilityId];
        if (f.upgradeQueue) {
          f.upgradeQueue.boardApproved = true;
        }
        s.clubs[s.currentClubId].funds -= cost;
        s.clubs[s.currentClubId].boardSatisfaction = Math.min(
          100,
          s.clubs[s.currentClubId].boardSatisfaction + 2
        );
      });
      get().addNotification({
        type: 'board',
        title: '董事会通过',
        message: `${facility.name} 升级申请已通过，已拨款 ${cost} 万欧元`,
      });
      return { success: true, message: '审批通过' };
    },

    rejectFacilityUpgrade: (facilityId) => {
      const state = get();
      const facility = state.facilities[facilityId];
      if (!facility || !facility.upgradeQueue) {
        return { success: false, message: '没有待审批的升级申请' };
      }
      set((s) => {
        delete s.facilities[facilityId].upgradeQueue;
        s.clubs[s.currentClubId].boardSatisfaction = Math.max(
          0,
          s.clubs[s.currentClubId].boardSatisfaction - 5
        );
      });
      get().addNotification({
        type: 'board',
        title: '董事会否决',
        message: `${facility.name} 升级申请被董事会否决`,
      });
      return { success: true, message: '申请已驳回' };
    },

    trainPlayer: (playerId, focusSkill) => {
      const state = get();
      const player = state.players[playerId];
      if (!player) return { success: false, message: '球员不存在' };
      if (player.clubId !== state.currentClubId) return { success: false, message: '不是本俱乐部球员' };

      const trainingCost = 20;
      const club = state.clubs[state.currentClubId];
      if (!club || club.funds < trainingCost) return { success: false, message: '训练经费不足' };

      const facilities = Object.values(state.facilities).filter(
        f => f.clubId === state.currentClubId && f.type === 'trainingGround'
      );
      const tgLevel = facilities[0]?.level || 1;
      const gain = 1 + Math.floor(tgLevel / 3) + Math.floor(Math.random() * 2);

      set((s) => {
        const p = s.players[playerId];
        p.skills[focusSkill] = Math.min(100, p.skills[focusSkill] + gain);
        p.value = calcPlayerValue(p, s.globalPlayerPrices, s.transferStormMultiplier);
        s.clubs[s.currentClubId].funds -= trainingCost;
      });

      return { success: true, message: `${player.name} 的${focusSkill}提升了 ${gain} 点` };
    },

    addNotification: (n) => {
      set((s) => {
        s.notifications.unshift({
          ...n,
          id: generateId(),
          timestamp: Date.now(),
          read: false,
        });
        if (s.notifications.length > 50) s.notifications.pop();
      });
    },

    markNotificationRead: (id) => {
      set((s) => {
        const n = s.notifications.find(x => x.id === id);
        if (n) n.read = true;
      });
    },

    markAllNotificationsRead: () => {
      set((s) => {
        for (const n of s.notifications) n.read = true;
      });
    },

    generateWeeklyReport: () => {
      const state = get();
      const clubId = state.currentClubId;
      const clubPlayers = Object.values(state.players).filter(p => p.clubId === clubId);
      const league = Object.values(state.leagues)[0];
      const standing = league?.standings.find(s => s.clubId === clubId);

      const radarData = {
        shooting: Math.round(clubPlayers.reduce((s, p) => s + p.skills.shooting, 0) / clubPlayers.length),
        passing: Math.round(clubPlayers.reduce((s, p) => s + p.skills.passing, 0) / clubPlayers.length),
        defending: Math.round(clubPlayers.reduce((s, p) => s + p.skills.defending, 0) / clubPlayers.length),
        stamina: Math.round(clubPlayers.reduce((s, p) => s + p.skills.stamina, 0) / clubPlayers.length),
      };

      const pointsHistory: number[] = [];
      let accumPoints = 0;
      for (let i = 0; i < Math.min(10, league?.currentRound || 0); i++) {
        accumPoints += Math.floor(Math.random() * 3) + 1;
        pointsHistory.push(accumPoints);
      }
      if (standing) pointsHistory[pointsHistory.length - 1] = standing.points;

      const ticketSales = Math.floor(Math.random() * 300) + 100;
      const sponsorship = Math.floor(Math.random() * 200) + 50;
      const merchandise = Math.floor(Math.random() * 80) + 20;
      const transferIncome = Math.random() > 0.7 ? Math.floor(Math.random() * 500) : 0;
      const playerWages = Math.floor(clubPlayers.reduce((s, p) => s + p.wage, 0) / 4);
      const facilityCosts = Math.floor(Math.random() * 60) + 20;
      const transferExpense = Math.random() > 0.75 ? Math.floor(Math.random() * 400) : 0;

      const income = ticketSales + sponsorship + merchandise + transferIncome;
      const expenses = playerWages + facilityCosts + transferExpense;

      const topPerformers = [...clubPlayers]
        .sort((a, b) => (b.reputation + b.level * 5) - (a.reputation + a.level * 5))
        .slice(0, 5)
        .map(p => ({
          playerId: p.id,
          playerName: p.name,
          rating: Math.round((p.skills.shooting + p.skills.passing + p.skills.defending + p.skills.stamina) / 4 + p.level * 2),
        }));

      const report: WeeklyReport = {
        week: state.currentWeek,
        clubId,
        radarData,
        pointsHistory,
        finances: {
          income,
          expenses,
          netProfit: income - expenses,
          breakdown: {
            ticketSales,
            sponsorship,
            merchandise,
            transferIncome,
            playerWages,
            facilityCosts,
            transferExpense,
          },
        },
        topPerformers,
        generatedAt: Date.now(),
      };

      set((s) => {
        s.weeklyReports.unshift(report);
      });

      return report;
    },

    getClubPlayers: (clubId) => {
      return Object.values(get().players).filter(p => p.clubId === clubId);
    },

    getClubFacilities: (clubId) => {
      return Object.values(get().facilities).filter(f => f.clubId === clubId);
    },

    getClubStaff: (clubId) => {
      return Object.values(get().staff)
        .filter(s => s.clubId === clubId)
        .map(s => ({ id: s.id, name: s.name, role: s.role, ability: s.ability }));
    },

    getClubMatches: (clubId) => {
      return Object.values(get().matches)
        .filter(m => m.homeClubId === clubId || m.awayClubId === clubId)
        .sort((a, b) => b.createdAt - a.createdAt);
    },

    advanceWeek: () => {
      const state = get();
      const leagues = Object.values(state.leagues) as GameState['leagues'][string][];
      for (const league of leagues) {
        if (league.currentRound < league.totalRounds) {
          const newFixtures = generateMissingFixtures(league, state.clubs, state.matches);
          set((s) => {
            for (const m of newFixtures) {
              s.matches[m.id] = m;
            }
          });
          const state2 = get();
          const result = doSimulateEntireRound(
            league.id,
            league.currentRound + 1,
            state2.matches,
            state2.players,
            state2.clubs,
            state2.staff
          );
          set((s) => {
            s.players = result.updatedPlayers;
            for (const m of result.matches) {
              s.matches[m.id] = m;
            }
            league.currentRound += 1;
            for (const delta of result.standingsDelta) {
              const st = league.standings.find((x) => x.clubId === delta.clubId);
              if (st) {
                st.played += 1;
                st.won += delta.won;
                st.drawn += delta.drawn;
                st.lost += delta.lost;
                st.goalsFor += delta.gf;
                st.goalsAgainst += delta.ga;
                st.points += delta.points;
                st.form = [...st.form.slice(-4), delta.form];
              }
            }
            league.standings.sort((a, b) => {
              if (b.points !== a.points) return b.points - a.points;
              const gdA = a.goalsFor - a.goalsAgainst;
              const gdB = b.goalsFor - b.goalsAgainst;
              if (gdB !== gdA) return gdB - gdA;
              return b.goalsFor - a.goalsFor;
            });
          });
          if (result.completed > 0) {
            for (const m of result.matches) {
              const h = state2.clubs[m.homeClubId];
              const a = state2.clubs[m.awayClubId];
              if (h && a) {
                get().addNotification({
                  type: 'match',
                  title: `第${m.round}轮战报`,
                  message: `${h.name} ${m.homeScore} - ${m.awayScore} ${a.name}`,
                });
              }
            }
          }
        }
      }
      set((s) => {
        s.currentWeek += 1;
        const facilitiesList = Object.values(s.facilities) as GameState['facilities'][string][];
        for (const f of facilitiesList) {
          if (f.upgradeQueue?.boardApproved && f.upgradeQueue.daysRemaining > 0) {
            f.upgradeQueue.daysRemaining -= 1;
            f.constructionProgress = Math.min(
              100,
              f.constructionProgress + Math.floor(100 / (f.level + 1))
            );
            if (f.upgradeQueue.daysRemaining <= 0) {
              f.level = f.upgradeQueue.targetLevel;
              f.constructionProgress = 100;
              if (f.type === 'stadium') {
                f.capacity = (f.capacity || 20000) + 5000;
              }
              delete f.upgradeQueue;
            }
          }
        }
        if (s.transferStormActive) {
          s.transferStormMultiplier = 1 + (Math.random() * 0.2 - 0.1);
          if (Math.random() < 0.35) {
            s.transferStormActive = false;
            s.transferStormMultiplier = 1;
          }
        }
      });
      get().generateWeeklyReport();
    },

    generateNextRoundFixtures: (leagueId) => {
      const state = get();
      const league = state.leagues[leagueId];
      if (!league) return [];
      const fixtures = generateMissingFixtures(league, state.clubs, state.matches);
      set((s) => {
        for (const m of fixtures) {
          s.matches[m.id] = m;
        }
      });
      return fixtures;
    },

    simulateEntireRound: (leagueId) => {
      const state = get();
      const league = state.leagues[leagueId];
      if (!league) return { completed: 0 };
      const result = doSimulateEntireRound(
        leagueId,
        league.currentRound,
        state.matches,
        state.players,
        state.clubs,
        state.staff
      );
      set((s) => {
        s.players = result.updatedPlayers;
        for (const m of result.matches) {
          s.matches[m.id] = m;
        }
        for (const delta of result.standingsDelta) {
          const st = league.standings.find((x) => x.clubId === delta.clubId);
          if (st) {
            st.played += 1;
            st.won += delta.won;
            st.drawn += delta.drawn;
            st.lost += delta.lost;
            st.goalsFor += delta.gf;
            st.goalsAgainst += delta.ga;
            st.points += delta.points;
            st.form = [...st.form.slice(-4), delta.form];
          }
        }
        league.standings.sort((a, b) => {
          if (b.points !== a.points) return b.points - a.points;
          const gdA = a.goalsFor - a.goalsAgainst;
          const gdB = b.goalsFor - b.goalsAgainst;
          if (gdB !== gdA) return gdB - gdA;
          return b.goalsFor - a.goalsFor;
        });
      });
      return { completed: result.completed };
    },
  }))
);
