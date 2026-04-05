import React, { useState, useEffect } from 'react';
import './css/laundryResv.css';
import { supabase, ensureValidSession } from '../supabaseClient';

function LaundryResv({ userInfo }) {
  const today = new Date();
  const year = today.getFullYear();
  const month = (today.getMonth() + 1).toString().padStart(2, '0');
  const day = today.getDate().toString().padStart(2, '0');
  const formattedDate = `${year}.${month}.${day}`;

  // 시간대 정의 (4개)
  const timeSlots = [
    { start: '18:20', end: '19:10', label: '18:20~19:10' },
    { start: '19:20', end: '20:10', label: '19:20~20:10' },
    { start: '20:20', end: '21:10', label: '20:20~21:10' },
    { start: '21:20', end: '22:10', label: '21:20~22:10' },
  ];

  // 세탁기 개수 (3개)
  const machineCount = 3;

  // 예약 슬롯 초기화 (3열 x 4행)
  // 401~407호를 고정값으로 할당하고, 나머지는 빈 슬롯으로 설정
  // 각 시간대별로 고정 호실을 분배: 시간대1(2개), 시간대2(2개), 시간대3(2개), 시간대4(1개)
  const initializeSlots = () => {
    const slots = [];
    // 시간대별 고정 호실 할당: [시간대 인덱스][세탁기 번호-1] = 호실
    const fixedRoomMap = {
      0: { 0: '401호', 1: '402호' }, // 첫 번째 시간대: 1번, 2번 세탁기
      1: { 0: '403호', 1: '404호' }, // 두 번째 시간대: 1번, 2번 세탁기
      2: { 0: '405호', 1: '406호' }, // 세 번째 시간대: 1번, 2번 세탁기
      3: { 0: '407호' },              // 네 번째 시간대: 1번 세탁기
    };

    for (let machine = 1; machine <= machineCount; machine++) {
      for (let timeIndex = 0; timeIndex < timeSlots.length; timeIndex++) {
        const slotId = `${machine}-${timeIndex}`;

        // 해당 시간대와 세탁기에 고정 호실이 할당되어 있는지 확인
        const fixedRoomForTime = fixedRoomMap[timeIndex];
        const room = fixedRoomForTime && fixedRoomForTime[machine - 1] ? fixedRoomForTime[machine - 1] : null;
        const status = room ? 'reserved' : 'available';

        slots.push({
          id: slotId,
          machine: machine,
          timeIndex: timeIndex,
          timeSlot: timeSlots[timeIndex],
          status: status, // available, reserved, in-use
          room: room,
          name: room ? '고정 할당' : null,
          userId: room ? 'fixed' : null, // 고정 할당은 특별한 userId
          isFixed: !!room, // 고정 할당 여부 표시
        });
      }
    }
    return slots;
  };

  const [reservationSlots, setReservationSlots] = useState(initializeSlots);
  const [washMacs, setWashMacs] = useState([
    { id: 1, status: '비어있음' },
    { id: 2, status: '비어있음' },
    { id: 3, status: '비어있음' },
  ]);

  const washMacImagePath = '/img/washMacImg.svg';
  const emptyWashMacImagePath = '/img/emptyWashMacImg.svg';

  // 현재 시간과 비교하여 슬롯 상태 확인
  const getSlotStatus = (timeSlot) => {
    const now = new Date();
    const currentTime = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;

    const [startHour, startMin] = timeSlot.start.split(':').map(Number);
    const [endHour, endMin] = timeSlot.end.split(':').map(Number);

    const startTime = startHour * 60 + startMin;
    const endTime = endHour * 60 + endMin;
    const [currentHour, currentMin] = currentTime.split(':').map(Number);
    const currentTimeMinutes = currentHour * 60 + currentMin;

    // 시간대가 지났으면 'past', 현재 진행 중이면 'in-use', 아직 안 지났으면 'future'
    if (currentTimeMinutes > endTime) {
      return 'past'; // 지난 시간
    } else if (currentTimeMinutes >= startTime && currentTimeMinutes <= endTime) {
      return 'in-use'; // 현재 사용 중
    } else {
      return 'future'; // 아직 안 지남
    }
  };

  // 더미 예약 데이터
  const dummyReservations = [
    { machine: 1, time_index: 0, room_number: '401호', user_name: '고정 할당', user_id: 'fixed' },
    { machine: 2, time_index: 0, room_number: '402호', user_name: '고정 할당', user_id: 'fixed' },
    { machine: 1, time_index: 1, room_number: '403호', user_name: '고정 할당', user_id: 'fixed' },
    { machine: 2, time_index: 1, room_number: '404호', user_name: '고정 할당', user_id: 'fixed' },
    { machine: 1, time_index: 2, room_number: '405호', user_name: '고정 할당', user_id: 'fixed' },
    { machine: 2, time_index: 2, room_number: '406호', user_name: '고정 할당', user_id: 'fixed' },
    { machine: 1, time_index: 3, room_number: '407호', user_name: '고정 할당', user_id: 'fixed' },
    { machine: 3, time_index: 1, room_number: '410호', user_name: '박학생', user_id: 'user1' },
  ];

  // Supabase에서 예약 데이터 가져오기
  const fetchReservations = async () => {
    try {
      let data = [];
      try {
        await ensureValidSession();
        const result = await supabase
          .from('laundry_reservations')
          .select('*')
          .eq('date', formattedDate);
        
        if (result.error) throw result.error;
        data = result.data || [];
      } catch (e) {
        console.warn('세션 없음 또는 DB 오류, 더미 예약 데이터 사용');
        data = dummyReservations;
      }

      if (!data || data.length === 0) {
        data = dummyReservations;
      }

      // 예약 데이터를 슬롯에 반영
      setReservationSlots(currentSlots => {
        return currentSlots.map(slot => {
          const reservation = data.find(
            r => r.machine === slot.machine && r.time_index === slot.timeIndex
          );

          const slotStatus = getSlotStatus(slot.timeSlot);
          
          if (reservation) {
            return {
              ...slot,
              status: slotStatus === 'in-use' ? 'in-use' : 'reserved',
              room: reservation.room_number || null,
              name: reservation.user_name || null,
              userId: reservation.user_id || null,
              isFixed: reservation.user_id === 'fixed',
            };
          } else {
            return {
              ...slot,
              status: slotStatus === 'past' ? 'past' : slotStatus === 'in-use' ? 'in-use' : 'available',
              room: null,
              name: null,
              userId: null,
            };
          }
        });
      });

      updateMachineStatus(data);
    } catch (error) {
      console.error('예약 데이터 가져오기 중 오류:', error);
    }
  };

  // 세탁기 상태 업데이트
  const updateMachineStatus = (reservations) => {
    const machineStatuses = [1, 2, 3].map(machineId => {
      const machineReservations = reservations.filter(r => r.machine === machineId);
      const hasActiveReservation = machineReservations.some(reservation => {
        const slotStatus = getSlotStatus(timeSlots[reservation.time_index]);
        return slotStatus === 'in-use';
      });
      return {
        id: machineId,
        status: hasActiveReservation ? '사용중' : '비어있음',
      };
    });
    setWashMacs(machineStatuses);
  };

  // 예약/취소 처리
  const handleReservationClick = async (slotId, e) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }

    if (!userInfo) {
      alert('로그인이 필요합니다.');
      return;
    }

    const slot = reservationSlots.find(s => s.id === slotId);
    if (!slot) return;

    // 지난 시간대는 예약 불가
    const slotStatus = getSlotStatus(slot.timeSlot);
    if (slotStatus === 'past') {
      alert('이미 지난 시간대입니다.');
      return;
    }

    // 현재 사용 중인 시간대는 예약 불가
    if (slotStatus === 'in-use') {
      alert('현재 사용 중인 시간대입니다.');
      return;
    }

    // 고정 할당 슬롯은 예약/취소 불가
    if (slot.isFixed) {
      alert('고정 할당된 시간대는 예약할 수 없습니다.');
      return;
    }

    // 이미 예약된 슬롯 처리 (취소)
    if (slot.status === 'reserved') {
      const slotUserId = String(slot.userId || '');
      const currentUserId = String(userInfo?.id || '');
      const isMyReservation = slotUserId === currentUserId && slotUserId !== '';

      if (isMyReservation) {
        if (!window.confirm('예약을 취소하시겠습니까?')) return;

        if (userInfo.id === 'guest') {
          setReservationSlots(currentSlots =>
            currentSlots.map(s =>
              s.id === slotId
                ? { ...s, status: 'available', room: null, name: null, userId: null }
                : s
            )
          );
          alert('예약이 취소되었습니다. (게스트 모드)');
          return;
        }

        try {
          await ensureValidSession();
          const { error } = await supabase
            .from('laundry_reservations')
            .delete()
            .eq('date', formattedDate)
            .eq('machine', slot.machine)
            .eq('time_index', slot.timeIndex)
            .eq('user_id', String(userInfo.id));

          if (error) throw error;
          await fetchReservations();
          alert('예약이 취소되었습니다.');
        } catch (error) {
          console.error('예약 취소 실패:', error);
          alert('예약 취소 중 오류가 발생했습니다.');
        }
      } else {
        alert('다른 사용자의 예약입니다.');
      }
      return;
    }

    // 예약하기
    if (slot.status === 'available') {
      if (userInfo.id === 'guest') {
        setReservationSlots(currentSlots =>
          currentSlots.map(s =>
            s.id === slotId
              ? {
                  ...s,
                  status: 'reserved',
                  room: userInfo.room_number ? `${userInfo.room_number}호` : '401호',
                  name: userInfo.name || '김미림',
                  userId: 'guest',
                }
              : s
          )
        );
        alert('예약이 완료되었습니다! (게스트 모드)');
        return;
      }

      try {
        await ensureValidSession();
        const { error } = await supabase
          .from('laundry_reservations')
          .insert([
            {
              date: formattedDate,
              machine: slot.machine,
              time_index: slot.timeIndex,
              user_id: String(userInfo.id),
              user_name: userInfo.name,
              room_number: userInfo.room_number ? `${userInfo.room_number}호` : '',
            },
          ]);

        if (error) throw error;
        
        // 알람 생성 (비동기)
        supabase.from('alarm').insert([{
          user_id: String(userInfo.id),
          type: '세탁',
          message: `오늘 ${slot.timeSlot.label} 세탁 예약이 완료되었습니다.`,
          is_read: false,
        }]).then();

        await fetchReservations();
        alert('예약이 완료되었습니다!');
      } catch (error) {
        console.error('예약 실패:', error);
        alert('예약 중 오류가 발생했습니다.');
      }
    }
  };

  // 초기 로드 및 실시간 구독
  useEffect(() => {
    fetchReservations();

    // Supabase Realtime 구독
    const subscription = supabase
      .channel('laundry_reservations_changes')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'laundry_reservations',
          filter: `date=eq.${formattedDate}`,
        },
        (payload) => {
          console.log('예약 변경 감지:', payload);
          fetchReservations(); // 변경 시 다시 가져오기
        }
      )
      .subscribe();

    // 주기적으로 상태 업데이트 (시간대 변경 감지)
    const intervalId = setInterval(() => {
      fetchReservations();
    }, 60000); // 1분마다

    return () => {
      subscription.unsubscribe();
      clearInterval(intervalId);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [formattedDate]);

  return (
    <div className='container2'>
      <div className="contentText">
        <h5 className="laundryResv-title">세탁 예약</h5>
        <p className="current-date">{formattedDate}</p>

        <div className="wash-mac-list">
          {washMacs.map((machine) => (
            <div key={machine.id} className="wash-mac-item">
              <div className="wash-mac-image-wrapper">
                <span className="wash-mac-number">{machine.id}번</span>
                <img
                  src={machine.status === '비어있음' ? emptyWashMacImagePath : washMacImagePath}
                  alt="Washing Machine"
                  className="wash-mac-image"
                />
              </div>
              <div className={`wash-mac-status ${machine.status === '사용중' ? 'in-use' : 'empty'}`}>
                {machine.status}
              </div>
            </div>
          ))}
        </div>
      </div>
      <div className='reservationBox'>
        <img className="resvTime" src="/img/resvTime.svg" alt="Reservation Box" />
        <div className='resvBox'>
          <div className='reservation-grid'>
            {reservationSlots.map((slot) => {
              // 지난 시간대
              if (slot.status === 'past') {
                return (
                  <div key={slot.id} className="reservation-slot past" title={slot.timeSlot.label}>
                    {/* 지난 시간대는 비활성화 */}
                  </div>
                );
              }

              // 현재 사용 중
              if (slot.status === 'in-use') {
                return (
                  <div key={slot.id} className="reservation-slot in-use" title={slot.timeSlot.label}>
                    <span className="slot-room">{slot.room || '사용중'}</span>
                    <span className="slot-name">{slot.name || ''}</span>
                  </div>
                );
              }

              // 예약됨 (기본 할당 정보 포함)
              if (slot.status === 'reserved') {
                // userId 비교 시 타입 변환 (문자열로 통일)
                const slotUserId = String(slot.userId || '');
                const currentUserId = String(userInfo?.id || '');
                const isMyReservation = slotUserId === currentUserId && slotUserId !== '';
                const isFixed = slot.isFixed || slotUserId === 'fixed';

                // room이나 name이 있으면 예약된 것으로 표시 (기본 할당 정보 포함)
                const hasReservation = slot.room || slot.name;

                return (
                  <div
                    key={slot.id}
                    className={`reservation-slot reserved ${isMyReservation ? 'my-reservation' : ''} ${isFixed ? 'fixed-reservation' : ''}`}
                    onClick={isMyReservation && !isFixed ? (e) => handleReservationClick(slot.id, e) : undefined}
                    title={slot.timeSlot.label}
                    style={{ cursor: isMyReservation && !isFixed ? 'pointer' : 'default' }}
                  >
                    {hasReservation && (
                      <>
                        <span className="slot-room">{slot.room || ''}</span>
                        <span className="slot-name">{slot.name || ''}</span>
                      </>
                    )}
                  </div>
                );
              }

              // 예약 가능
              // 고정 할당 슬롯이 실수로 available 상태가 되어도 클릭 방지
              const isFixed = slot.isFixed || slot.userId === 'fixed';
              return (
                <div
                  key={slot.id}
                  className={`reservation-slot available ${isFixed ? 'restricted' : ''}`}
                  onClick={!isFixed ? (e) => handleReservationClick(slot.id, e) : undefined}
                  title={slot.timeSlot.label}
                  style={{ cursor: isFixed ? 'not-allowed' : 'pointer' }}
                >
                  {/* 예약 가능한 슬롯 */}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

export default LaundryResv;
