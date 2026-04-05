import React, { useState, useRef, useEffect } from 'react';
import { supabase, ensureValidSession } from '../supabaseClient';
import './css/profiledetail.css';

function ProfileDetail({ userInfo, onUserInfoUpdate, onUserProfileUpdate }) {
  const handleUserUpdate = onUserProfileUpdate || onUserInfoUpdate;
  const today = new Date();
  const year = today.getFullYear();
  const month = (today.getMonth() + 1).toString().padStart(2, '0');
  const day = today.getDate().toString().padStart(2, '0');
  const formattedDate = `${year}.${month}.${day}`;

  const [profileImage, setProfileImage] = useState('');
  const [points, setPoints] = useState({ merits: 0, demerits: 0 });
  const [editingField, setEditingField] = useState(null);
  const [editValues, setEditValues] = useState({
    name: '',
    room_number: '',
    student_id: '',
  });

  const fileInputRef = useRef(null);
  const nameInputRef = useRef(null);
  const roomNumberInputRef = useRef(null);
  const studentIdInputRef = useRef(null);
  const editIconPath = process.env.PUBLIC_URL + '/img/edit.svg';
  const plusIconPath = process.env.PUBLIC_URL + '/img/plus.svg';
  const minusIconPath = process.env.PUBLIC_URL + '/img/minus.svg';

  useEffect(() => {
    if (userInfo) {
      // null/undefined 안전하게 처리
      setPoints({
        merits: userInfo.merits != null ? Number(userInfo.merits) : 0,
        demerits: userInfo.demerits != null ? Number(userInfo.demerits) : 0,
      });
      // 빈 문자열 체크 추가
      const imageUrl = userInfo.profile_image?.trim();
      setProfileImage(imageUrl && imageUrl !== '' ? imageUrl : process.env.PUBLIC_URL + '/img/default-profile.png');
      setEditValues({
        name: userInfo.name != null ? String(userInfo.name) : '',
        room_number: userInfo.room_number != null ? String(userInfo.room_number) : '',
        student_id: userInfo.student_id != null ? String(userInfo.student_id) : '',
      });
    } else {
      // userInfo가 null인 경우 기본값 설정
      setPoints({ merits: 0, demerits: 0 });
      setProfileImage(process.env.PUBLIC_URL + '/img/default-profile.png');
      setEditValues({ name: '', room_number: '', student_id: '' });
    }
  }, [userInfo]);

  const handleImageChange = async (event) => {
    console.log('=== 프로필 이미지 업로드 시작 ===');
    console.log('[1단계] 이벤트 객체:', event);
    
    const file = event.target.files[0];
    console.log('[2단계] 선택된 파일:', {
      name: file?.name,
      type: file?.type,
      size: file?.size,
      lastModified: file?.lastModified
    });
    
    console.log('[3단계] 사용자 정보 확인:', {
      userId: userInfo?.id,
      currentProfileImage: userInfo?.profile_image,
      hasUserInfo: !!userInfo
    });

    if (!file || !userInfo?.id) {
      console.error('[오류] 파일 또는 사용자 ID 없음:', { file: !!file, userId: userInfo?.id });
      alert("파일을 선택하거나 사용자 ID를 찾을 수 없습니다.");
      return;
    }

    if (userInfo.id === 'guest') {
      alert('게스트 모드에서는 프로필 이미지를 변경할 수 없습니다.');
      return;
    }

    // 세션 확인 및 갱신
    try {
      await ensureValidSession();
      console.log('[이미지 업로드] 세션 확인 완료');
    } catch (sessionError) {
      console.error('[이미지 업로드] 세션 오류:', sessionError);
      alert('세션 오류가 발생했습니다. 페이지를 새로고침해주세요: ' + sessionError.message);
      return;
    }

    // 파일 타입 검증
    console.log('[4단계] 파일 타입 검증 시작');
    console.log('[4-1] 파일 타입:', file.type);
    if (!file.type.startsWith('image/')) {
      console.error('[오류] 이미지 파일이 아님:', file.type);
      alert('이미지 파일만 업로드 가능합니다.');
      return;
    }
    console.log('[4-2] 파일 타입 검증 통과 ✓');

    // 파일 크기 제한 (5MB)
    console.log('[5단계] 파일 크기 검증 시작');
    const maxSize = 5 * 1024 * 1024; // 5MB
    console.log('[5-1] 파일 크기:', file.size, 'bytes (', (file.size / 1024 / 1024).toFixed(2), 'MB )');
    console.log('[5-2] 최대 허용 크기:', maxSize, 'bytes (5MB)');
    if (file.size > maxSize) {
      console.error('[오류] 파일 크기 초과:', file.size, '>', maxSize);
      alert('파일 크기는 5MB 이하여야 합니다.');
      return;
    }
    console.log('[5-3] 파일 크기 검증 통과 ✓');

    // 파일명 생성
    console.log('[6단계] 파일명 생성 시작');
    const fileExt = file.name.split('.').pop().toLowerCase();
    console.log('[6-1] 파일 확장자:', fileExt);
    const timestamp = Date.now();
    const fileName = `${userInfo.id}-${timestamp}.${fileExt}`;
    // Supabase Storage 경로: public/images/ 대신 images/ 사용 (bucket이 이미 public이므로)
    const filePath = `profile_images/${fileName}`;
    console.log('[6-2] 생성된 파일명:', fileName);
    console.log('[6-3] 전체 파일 경로:', filePath);

    try {
      // avatars bucket에서 기존 이미지 확인 및 삭제
      console.log('[7단계] avatars bucket에서 기존 이미지 확인 및 삭제 시도');
      const BUCKET_NAME = 'avatars';
      
      try {
        // avatars bucket의 image 폴더에서 사용자 ID로 시작하는 파일 찾기
        await ensureValidSession();
        console.log('[7-1] avatars bucket의 image 폴더 목록 조회 시작...');
        const { data: fileList, error: listError } = await supabase.storage
          .from(BUCKET_NAME)
          .list('image', {
            limit: 100,
            offset: 0,
            sortBy: { column: 'created_at', order: 'desc' }
          });
        
        if (listError) {
          console.warn('[7-2] 파일 목록 조회 실패 (계속 진행):', listError);
        } else {
          console.log('[7-2] 파일 목록 조회 성공, 파일 개수:', fileList?.length || 0);
          
          // 사용자 ID로 시작하는 파일 찾기
          const userFiles = fileList?.filter(file => file.name.startsWith(`${userInfo.id}-`)) || [];
          console.log('[7-3] 사용자 파일 발견:', userFiles.length, '개');
          console.log('[7-4] 사용자 파일 목록:', userFiles.map(f => f.name));
          
          if (userFiles.length > 0) {
            // 기존 파일들 삭제 시도
            const filePaths = userFiles.map(file => `image/${file.name}`);
            console.log('[7-5] 기존 파일 삭제 시작, 경로:', filePaths);
            
            await ensureValidSession();
            const { data: deleteData, error: deleteError } = await supabase.storage
              .from(BUCKET_NAME)
              .remove(filePaths);
            
            if (deleteError) {
              console.warn('[7-6] 기존 파일 삭제 실패 (계속 진행):', deleteError);
            } else {
              console.log('[7-6] 기존 파일 삭제 성공:', deleteData);
            }
          } else {
            console.log('[7-5] 기존 파일 없음, 삭제 단계 건너뜀');
          }
        }
      } catch (deleteError) {
        console.warn('[7-7] 기존 이미지 확인/삭제 중 예외 발생 (무시됨):', deleteError);
      }

      // avatars bucket에 이미지 업로드 (강제 시도)
      console.log('[8단계] Storage에 이미지 업로드 시작 (강제 시도)');
      console.log('[8-1] Bucket 이름:', BUCKET_NAME);
      console.log('[8-2] 업로드 경로:', filePath);
      console.log('[8-3] 업로드 옵션:', {
        cacheControl: '3600',
        upsert: true,
        contentType: file.type
      });
      
      console.log('[8-5] 업로드 요청 전송...');
      console.log('[8-5-1] File 객체:', {
        name: file.name,
        type: file.type,
        size: file.size,
        lastModified: new Date(file.lastModified).toISOString()
      });
      
      const uploadStartTime = Date.now();
      console.log('[8-5-2] 업로드 시작 시간:', new Date(uploadStartTime).toISOString());
      
      let uploadData, uploadError;
      try {
        console.log('[8-5-3] upload() 메서드 호출 직전...');
        console.log('[8-5-4] supabase.storage 객체 존재 여부:', !!supabase.storage);
        console.log('[8-5-5] from("' + BUCKET_NAME + '") 호출...');
        const storageBucket = supabase.storage.from(BUCKET_NAME);
        console.log('[8-5-6] storageBucket 객체 존재 여부:', !!storageBucket);
        console.log('[8-5-7] upload 메서드 존재 여부:', typeof storageBucket.upload === 'function');
        console.log('[8-5-8] upload() 메서드 호출 시작...');
        console.log('[8-5-9] 전달할 파라미터:', {
          filePath,
          fileName: file.name,
          fileSize: file.size,
          fileType: file.type,
          options: {
            cacheControl: '3600',
            upsert: true,
            contentType: file.type
          }
        });
        
        // 직접 await로 호출하고 상세 로깅
        console.log('[8-5-10] await 시작...');
        console.log('[8-5-10-1] 실제 업로드 요청 전송:', {
          bucket: BUCKET_NAME,
          path: filePath,
          fileSize: file.size,
          fileType: file.type
        });
        
        // 네트워크 요청 상태 모니터링
        let requestStarted = false;
        const startTime = Date.now();
        
        // 주기적으로 상태 로깅 (5초마다)
        const statusInterval = setInterval(() => {
          const elapsed = Date.now() - startTime;
          console.log(`[8-5-10-2] ⏳ 업로드 대기 중... (경과 시간: ${elapsed}ms)`);
          if (!requestStarted) {
            console.log('[8-5-10-3] ⚠️ 아직 요청이 시작되지 않았습니다.');
          }
        }, 5000);
        
        // 타임아웃 설정 (30초)
        const uploadPromise = storageBucket.upload(filePath, file, { 
          cacheControl: '3600', 
          upsert: true,
          contentType: file.type
        }).then(result => {
          requestStarted = true;
          clearInterval(statusInterval);
          return result;
        }).catch(error => {
          requestStarted = true;
          clearInterval(statusInterval);
          throw error;
        });
        
        const timeoutPromise = new Promise((_, reject) => {
          setTimeout(() => {
            clearInterval(statusInterval);
            reject(new Error('업로드 타임아웃: 60초 내에 응답이 없습니다. 네트워크 연결, RLS 정책, 또는 bucket 설정을 확인해주세요.'));
          }, 60000); // 60초로 증가
        });
        
        console.log('[8-5-10-4] Promise.race 시작 (업로드 또는 타임아웃)...');
        let uploadResult;
        try {
          uploadResult = await Promise.race([uploadPromise, timeoutPromise]);
        } catch (raceError) {
          clearInterval(statusInterval);
          if (raceError.message.includes('타임아웃')) {
            console.error('[8-5-10-5] ❌ 타임아웃 발생!');
            console.error('[8-5-10-6] 가능한 원인:');
            console.error('  1. 네트워크 연결 문제');
            console.error('  2. RLS 정책이 업로드를 차단하고 있음');
            console.error('  3. Bucket이 존재하지 않거나 접근 불가');
            console.error('  4. 인증 토큰이 만료되었거나 유효하지 않음');
            throw raceError;
          }
          throw raceError;
        }
        
        console.log('[8-5-11] await 완료!');
        console.log('[8-5-12] uploadResult 전체:', uploadResult);
        console.log('[8-5-13] uploadResult 타입:', typeof uploadResult);
        console.log('[8-5-14] uploadResult.data:', uploadResult?.data);
        console.log('[8-5-15] uploadResult.error:', uploadResult?.error);
        console.log('[8-5-16] uploadResult의 키들:', Object.keys(uploadResult || {}));
        
        // 업로드 성공 여부 확인
        if (uploadResult?.data) {
          console.log('[8-5-17] ✅ 업로드 성공 확인!');
          console.log('[8-5-17-1] 업로드된 파일 경로:', uploadResult.data.path);
          console.log('[8-5-17-2] 업로드된 파일 ID:', uploadResult.data.id);
          console.log('[8-5-17-3] 업로드된 파일 전체 정보:', JSON.stringify(uploadResult.data, null, 2));
        } else if (uploadResult?.error) {
          console.error('[8-5-17] ❌ 업로드 실패 확인!');
          console.error('[8-5-17-1] 오류 메시지:', uploadResult.error.message);
          console.error('[8-5-17-2] 오류 상태 코드:', uploadResult.error.statusCode);
        } else {
          console.warn('[8-5-17] ⚠️ 업로드 결과 불명확 (data와 error 모두 없음)');
        }
        
        uploadData = uploadResult?.data;
        uploadError = uploadResult?.error;
        
        console.log('[8-5-18] uploadData 할당 완료:', uploadData);
        console.log('[8-5-19] uploadError 할당 완료:', uploadError);
      } catch (uploadException) {
        console.error('[8-5-19] upload() 호출 중 예외 발생!');
        console.error('[8-5-20] 예외 타입:', uploadException?.constructor?.name);
        console.error('[8-5-21] 예외 메시지:', uploadException?.message);
        console.error('[8-5-22] 예외 스택:', uploadException?.stack);
        console.error('[8-5-23] 예외 전체:', uploadException);
        uploadError = uploadException;
      }
      
      const uploadEndTime = Date.now();
      const uploadDuration = uploadEndTime - uploadStartTime;
      console.log('[8-6] 업로드 완료 시간:', new Date(uploadEndTime).toISOString());
      console.log('[8-7] 업로드 소요 시간:', uploadDuration, 'ms');

      if (uploadError) {
        console.error('[8-8] Storage 업로드 오류 발생!');
        console.error('[8-8-1] 오류 객체:', uploadError);
        console.error('[8-8-2] 오류 메시지:', uploadError.message);
        console.error('[8-8-3] 오류 상세:', {
          message: uploadError.message,
          statusCode: uploadError.statusCode,
          error: uploadError.error,
          name: uploadError.name,
          stack: uploadError.stack
        });
        
        // 네트워크 오류인지 확인
        if (uploadError.message && uploadError.message.includes('Failed to fetch')) {
          console.error('[8-8-4] 네트워크 오류로 판단됨');
        }
        if (uploadError.message && uploadError.message.includes('policy')) {
          console.error('[8-8-5] RLS 정책 오류로 판단됨');
        }
        
        throw uploadError;
      }

      console.log('[8-8] ✅ Storage 업로드 성공!');
      console.log('[8-8-1] 업로드 응답 데이터:', uploadData);
      console.log('[8-8-2] 업로드된 파일 경로:', uploadData?.path);
      console.log('[8-8-3] 업로드된 파일 ID:', uploadData?.id);
      console.log('[8-8-4] 업로드된 파일 전체 정보:', JSON.stringify(uploadData, null, 2));

      // 업로드된 파일이 실제로 존재하는지 확인
      console.log('[8-9] 업로드된 파일 존재 확인 시작...');
      try {
        await ensureValidSession();
        const { data: listData, error: listError } = await supabase.storage
          .from(BUCKET_NAME)
          .list('image', {
            limit: 100,
            offset: 0,
            sortBy: { column: 'created_at', order: 'desc' }
          });
        
        if (listError) {
          console.warn('[8-9-1] 파일 목록 조회 실패 (계속 진행):', listError);
        } else {
          const uploadedFile = listData?.find(f => f.name === fileName);
          if (uploadedFile) {
            console.log('[8-9-2] ✅ 업로드된 파일 확인됨:', uploadedFile);
            console.log('[8-9-3] 파일 크기:', uploadedFile.metadata?.size, 'bytes');
            console.log('[8-9-4] 파일 생성 시간:', uploadedFile.created_at);
          } else {
            console.warn('[8-9-2] ⚠️ 업로드된 파일을 목록에서 찾을 수 없음 (목록 조회 지연일 수 있음)');
            console.log('[8-9-3] 조회된 파일 목록:', listData?.map(f => f.name));
          }
        }
      } catch (verifyError) {
        console.warn('[8-9-4] 파일 확인 중 오류 (계속 진행):', verifyError);
      }

      // Public URL 가져오기
      console.log('[9단계] Public URL 생성 시작');
      console.log('[9-1] getPublicUrl 호출, bucket:', BUCKET_NAME, ', 경로:', filePath);
      const { data: publicUrlData } = supabase.storage
        .from(BUCKET_NAME)
        .getPublicUrl(filePath);
      
      console.log('[9-2] Public URL 데이터:', publicUrlData);
      const publicUrl = publicUrlData.publicUrl;
      console.log('[9-3] ✅ 생성된 Public URL:', publicUrl);
      
      // Public URL이 유효한지 확인
      console.log('[9-4] Public URL 유효성 검증...');
      console.log('[9-4-1] URL 형식:', publicUrl);
      console.log('[9-4-2] URL에 bucket 이름 포함:', publicUrl.includes(BUCKET_NAME));
      console.log('[9-4-3] URL에 파일 경로 포함:', publicUrl.includes(filePath));

      // users 테이블에 프로필 이미지 URL 업데이트
      await ensureValidSession();
      console.log('[10단계] users 테이블 업데이트 시작');
      console.log('[10-1] 업데이트할 사용자 ID:', userInfo.id);
      console.log('[10-2] 업데이트할 프로필 이미지 URL:', publicUrl);
      console.log('[10-3] 업데이트 쿼리 전송...');
      
      const updateStartTime = Date.now();
      const { data: updateData, error: updateError } = await supabase
        .from('users')
        .update({ profile_image: publicUrl })
        .eq('id', userInfo.id)
        .select();
      const updateEndTime = Date.now();
      const updateDuration = updateEndTime - updateStartTime;

      if (updateError) {
        console.error('[10-4] Users 테이블 업데이트 오류:', updateError);
        console.error('[10-5] 오류 상세:', {
          message: updateError.message,
          code: updateError.code,
          details: updateError.details,
          hint: updateError.hint
        });
        throw updateError;
      }

      console.log('[10-4] Users 테이블 업데이트 성공!');
      console.log('[10-5] 업데이트된 데이터:', updateData);
      console.log('[10-6] 업데이트 소요 시간:', updateDuration, 'ms');

      // 상태 업데이트
      console.log('[11단계] 로컬 상태 업데이트 시작');
      console.log('[11-1] 이전 프로필 이미지:', profileImage);
      console.log('[11-2] 새로운 프로필 이미지:', publicUrl);
      setProfileImage(publicUrl);
      console.log('[11-3] profileImage 상태 업데이트 완료');
      
      if (handleUserUpdate) {
        console.log('[11-4] handleUserUpdate 콜백 호출');
        const updatedUserInfo = { ...userInfo, profile_image: publicUrl };
        console.log('[11-5] 업데이트된 사용자 정보:', updatedUserInfo);
        handleUserUpdate(updatedUserInfo);
        console.log('[11-6] handleUserUpdate 콜백 완료');
      } else {
        console.log('[11-4] handleUserUpdate 콜백 없음, 건너뜀');
      }
      
      console.log('[12단계] 성공 메시지 표시');
      alert("프로필 이미지가 성공적으로 업데이트되었습니다.");
      
      // 파일 input 초기화 (같은 파일을 다시 선택할 수 있도록)
      console.log('[13단계] 파일 input 초기화');
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
        console.log('[13-1] 파일 input 초기화 완료');
      } else {
        console.log('[13-1] fileInputRef가 없음');
      }
      
      console.log('=== 프로필 이미지 업로드 완료 (성공) ===');
    } catch (error) {
      console.error('=== 프로필 이미지 업로드 실패 ===');
      console.error('[오류] 전체 오류 객체:', error);
      console.error('[오류] 오류 메시지:', error.message);
      console.error('[오류] 오류 스택:', error.stack);
      
      if (error.message && error.message.includes('policy')) {
        console.error('[오류 타입] RLS 정책 오류');
        console.error('[RLS 정책 오류 상세]');
        console.error('오류 메시지:', error.message);
        console.error('상태 코드:', error.statusCode);
        console.error('해결 방법:');
        console.error('1. Supabase Dashboard > SQL Editor에서 fix_storage_rls_policies.sql 실행');
        console.error('2. Storage > Policies에서 정책 확인');
        console.error('3. Storage > Buckets > avatars > Settings에서 RLS 활성화 확인');
        alert('RLS 정책 오류가 발생했습니다.\n\n해결 방법:\n\n방법 1 (권장):\n1. Supabase Dashboard > SQL Editor 열기\n2. fix_storage_rls_safe.sql 파일 내용 복사\n3. SQL Editor에 붙여넣고 Run 버튼 클릭\n4. Storage > Policies에서 정책 확인\n\n방법 2 (UI 사용):\n1. Supabase Dashboard > Storage > Policies\n2. avatars bucket 선택\n3. "New Policy" 클릭\n4. Policy name: "Allow authenticated uploads"\n5. Allowed operation: INSERT\n6. Target roles: authenticated\n7. USING expression: bucket_id = \'avatars\'\n8. WITH CHECK expression: bucket_id = \'avatars\'\n9. Save\n\n방법 3 (임시 테스트):\nStorage > Buckets > avatars > Settings에서\nRLS를 일시적으로 비활성화하여 테스트');
      } else if (error.message && error.message.includes('Bucket not found')) {
        console.error('[오류 타입] Bucket 없음 오류');
        alert('avatars bucket을 찾을 수 없습니다.\n\nSupabase 대시보드에서:\n1. Storage > Create bucket 클릭\n2. Bucket 이름: avatars\n3. Public bucket: true로 설정');
      } else {
        console.error('[오류 타입] 기타 오류');
        alert('프로필 이미지 업데이트 중 오류가 발생했습니다:\n' + (error.message || error));
      }
      console.error('=== 프로필 이미지 업로드 종료 (실패) ===');
    }
  };

  const handleDoubleClick = (field) => {
    setEditingField(field);
    setTimeout(() => {
      if (field === 'name' && nameInputRef.current) nameInputRef.current.focus();
      else if (field === 'room_number' && roomNumberInputRef.current) roomNumberInputRef.current.focus();
      else if (field === 'student_id' && studentIdInputRef.current) studentIdInputRef.current.focus();
    }, 10);
  };

  const handleCancelEdit = () => {
    setEditingField(null);
    if (userInfo) {
      setEditValues({
        name: userInfo.name != null ? String(userInfo.name) : '',
        room_number: userInfo.room_number != null ? String(userInfo.room_number) : '',
        student_id: userInfo.student_id != null ? String(userInfo.student_id) : '',
      });
    }
  };

  const handleSaveEdit = async (field) => {
    if (!userInfo?.id) {
      alert("사용자 ID를 찾을 수 없어 정보를 업데이트할 수 없습니다.");
      handleCancelEdit();
      return;
    }

    const changeValue = editValues[field];

    if (userInfo.id === 'guest') {
      const updatedUserInfo = { ...userInfo, [field]: changeValue };
      onUserProfileUpdate(updatedUserInfo);
      alert(`${field} 정보가 업데이트되었습니다. (게스트 모드)`);
      handleCancelEdit();
      return;
    }

    // 0단계: 요청 전 세션 확인 및 갱신
    try {
      await ensureValidSession();
      console.log('[세션 확인 완료] 요청 진행');
    } catch (sessionError) {
      console.error('[세션 오류]', sessionError);
      alert('세션 오류가 발생했습니다. 페이지를 새로고침해주세요: ' + sessionError.message);
      handleCancelEdit();
      return;
    }

    // 1단계: input에서 나오기 전에 input 안에 있는 요소(값)를 가져오기
    // changeValue는 이미 위에서 editValues[field]로 선언됨
    const processedValue = typeof changeValue === 'string' ? changeValue.trim() : changeValue;
    const dbValue = processedValue || null; // 빈 문자열은 null로 저장 (텍스트 필드)
    
    // 유효성 검사 (텍스트 필드이지만 숫자만 입력 가능)
    if (field === 'room_number' && dbValue && !/^\d+$/.test(dbValue)) {
      alert('호실은 숫자만 입력 가능합니다.');
      return;
    }
    
    if (field === 'student_id' && dbValue && !/^\d+$/.test(dbValue)) {
      alert('학번은 숫자만 입력 가능합니다.');
      return;
    }

    // 2단계: input 태그에서 나오기 (편집 모드 종료)
    setEditingField(null);

    try {
      const oldStudentId = field === 'student_id' ? userInfo.student_id : null;
      
      // 3단계: student_id를 업데이트하는 경우, 외래 키 제약 조건 처리
      if (field === 'student_id' && dbValue && oldStudentId) {
        console.log(`[외래 키 처리] student_id 변경: ${oldStudentId} -> ${dbValue}`);
        
        // Step 1: temporary_leave 테이블에서 이전 student_id를 가진 레코드의 ID를 먼저 조회
        console.log(`[외래 키 처리 Step 1] temporary_leave 테이블에서 이전 student_id를 가진 레코드 조회`);
        const { data: tempLeaveRecords, error: findError } = await supabase
          .from('temporary_leave')
          .select('id')
          .eq('student_id', oldStudentId);
        
        let recordIds = [];
        if (!findError && tempLeaveRecords && tempLeaveRecords.length > 0) {
          recordIds = tempLeaveRecords.map(record => record.id);
          console.log(`[외래 키 처리 Step 1 성공] temporary_leave 레코드 ${recordIds.length}개 발견:`, recordIds);
        } else {
          console.log(`[외래 키 처리 Step 1] temporary_leave 레코드 없음 (정상)`);
        }
        
        // Step 2: 세션 확인 후 temporary_leave 테이블의 student_id를 NULL로 설정 (외래 키 제약 조건 해제)
        if (recordIds.length > 0) {
          await ensureValidSession();
          console.log(`[외래 키 처리 Step 2] temporary_leave 테이블의 student_id를 NULL로 설정`);
          const { error: tempLeaveNullError } = await supabase
            .from('temporary_leave')
            .update({ student_id: null })
            .in('id', recordIds);
          
          if (tempLeaveNullError) {
            console.error(`[외래 키 처리 Step 2 실패] temporary_leave NULL 설정 실패:`, tempLeaveNullError);
            throw new Error(`관련 데이터 업데이트 실패: ${tempLeaveNullError.message}`);
          } else {
            console.log(`[외래 키 처리 Step 2 성공] temporary_leave 테이블의 student_id를 NULL로 설정 완료`);
          }
        }
        
        // Step 3: 세션 확인 후 users 테이블의 student_id 업데이트
        await ensureValidSession();
        console.log(`[외래 키 처리 Step 3] users 테이블의 student_id 업데이트`);
        const updateData = { [field]: dbValue || null };
        
        console.log(`[DB 저장 시도] 필드: ${field}, 값: ${dbValue}, 사용자 ID: ${userInfo.id}`);
        console.log(`[DB 저장 시도] 업데이트 데이터:`, updateData);
        
        const { data: updateResult, error: updateError } = await supabase
          .from('users')
          .update(updateData)
          .eq('id', userInfo.id)
          .select();

        if (updateError) {
          console.error(`[DB 저장 실패] 필드: ${field}`, updateError);
          throw updateError;
        }

        console.log(`[DB 저장 성공] 필드: ${field}`, updateResult);
        
        // Step 4: 세션 확인 후 users 테이블 업데이트 후, temporary_leave 테이블의 student_id를 새 값으로 업데이트
        if (recordIds.length > 0) {
          await ensureValidSession();
          console.log(`[외래 키 처리 Step 4] temporary_leave 테이블의 student_id를 새 값으로 업데이트`);
          
          // 저장한 ID를 사용하여 temporary_leave 테이블의 레코드를 새 값으로 업데이트
          const { error: tempLeaveFinalError } = await supabase
            .from('temporary_leave')
            .update({ student_id: dbValue })
            .in('id', recordIds);
          
          if (tempLeaveFinalError) {
            console.error(`[외래 키 처리 Step 4 실패] temporary_leave 최종 업데이트 실패:`, tempLeaveFinalError);
            // 외래 키 오류가 아니면 계속 진행
            if (!tempLeaveFinalError.message.includes('foreign key')) {
              throw new Error(`관련 데이터 업데이트 실패: ${tempLeaveFinalError.message}`);
            } else {
              console.warn(`[외래 키 처리] temporary_leave 최종 업데이트 실패했지만 계속 진행`);
            }
          } else {
            console.log(`[외래 키 처리 Step 4 성공] temporary_leave 테이블의 student_id를 새 값으로 업데이트 완료`);
          }
        }
      } else if (field === 'student_id' && dbValue) {
        // oldStudentId가 없는 경우 (처음 student_id 설정)
        const updateData = { [field]: dbValue || null };
        
        console.log(`[DB 저장 시도] 필드: ${field}, 값: ${dbValue}, 사용자 ID: ${userInfo.id}`);
        console.log(`[DB 저장 시도] 업데이트 데이터:`, updateData);
        
        const { data: updateResult, error: updateError } = await supabase
          .from('users')
          .update(updateData)
          .eq('id', userInfo.id)
          .select();

        if (updateError) {
          console.error(`[DB 저장 실패] 필드: ${field}`, updateError);
          throw updateError;
        }

        console.log(`[DB 저장 성공] 필드: ${field}`, updateResult);
      } else {
        // student_id가 아닌 다른 필드 업데이트 - 세션 확인 후 진행
        await ensureValidSession();
        const updateData = { [field]: dbValue || null };
        
        console.log(`[DB 저장 시도] 필드: ${field}, 값: ${dbValue}, 사용자 ID: ${userInfo.id}`);
        console.log(`[DB 저장 시도] 업데이트 데이터:`, updateData);
        
        const { data: updateResult, error: updateError } = await supabase
          .from('users')
          .update(updateData)
          .eq('id', userInfo.id)
          .select();

        if (updateError) {
          console.error(`[DB 저장 실패] 필드: ${field}`, updateError);
          throw updateError;
        }

        console.log(`[DB 저장 성공] 필드: ${field}`, updateResult);
      }

      // 5단계: 세션 확인 후 저장한 필드만 DB에서 다시 불러오기
      await ensureValidSession();
      const { data: fieldData, error: selectError } = await supabase
        .from('users')
        .select(field) // 해당 필드만 선택
        .eq('id', userInfo.id)
        .single();

      if (selectError) {
        console.error(`[DB 조회 실패] 필드: ${field}`, selectError);
        throw selectError;
      }

      console.log(`[DB 조회 성공] 필드: ${field}, 값:`, fieldData[field]);

      // 6단계: 세션 확인 후 전체 사용자 정보를 DB에서 다시 불러와서 화면 업데이트
      await ensureValidSession();
      console.log(`[화면 업데이트] 전체 사용자 정보 다시 불러오기 시작`);
      const { data: fullUserData, error: fullSelectError } = await supabase
        .from('users')
        .select('*')
        .eq('id', userInfo.id)
        .single();

      if (fullSelectError) {
        console.error(`[화면 업데이트 실패] 전체 사용자 정보 조회 실패:`, fullSelectError);
        // 전체 조회 실패해도 필드 데이터로 업데이트 시도
        const dbValue = fieldData[field];
        const partialUpdatedUserInfo = { ...userInfo, [field]: dbValue };
        if (handleUserUpdate) {
          handleUserUpdate(partialUpdatedUserInfo);
        }
        setEditValues(prev => ({
          ...prev,
          [field]: dbValue != null ? String(dbValue) : ''
        }));
        console.log(`[화면 업데이트 완료] 부분 업데이트 (필드: ${field}, DB 값: ${dbValue})`);
      } else {
        // 전체 사용자 정보로 업데이트
        console.log(`[화면 업데이트] 전체 사용자 정보 조회 성공:`, fullUserData);
        
        // null 값들을 안전하게 처리한 userInfo 생성
        const safeUpdatedUserInfo = {
          ...fullUserData,
          student_id: fullUserData.student_id != null ? fullUserData.student_id : null,
          room_number: fullUserData.room_number != null ? fullUserData.room_number : null,
          address: fullUserData.address != null ? fullUserData.address : null,
          merits: fullUserData.merits != null ? Number(fullUserData.merits) : 0,
          demerits: fullUserData.demerits != null ? Number(fullUserData.demerits) : 0,
          infocomplete: fullUserData.infocomplete != null ? Boolean(fullUserData.infocomplete) : false,
          name: fullUserData.name != null ? fullUserData.name : null,
          profile_image: fullUserData.profile_image != null ? fullUserData.profile_image : null,
        };
        
        // 부모 컴포넌트에 전체 업데이트된 정보 전달
        if (handleUserUpdate) {
          console.log(`[화면 업데이트] handleUserUpdate 호출:`, safeUpdatedUserInfo);
          handleUserUpdate(safeUpdatedUserInfo);
          console.log(`[화면 업데이트] handleUserUpdate 완료`);
        }
        
        // editValues도 DB에서 가져온 값으로 업데이트
        setEditValues(prev => ({
          ...prev,
          name: safeUpdatedUserInfo.name != null ? String(safeUpdatedUserInfo.name) : '',
          room_number: safeUpdatedUserInfo.room_number != null ? String(safeUpdatedUserInfo.room_number) : '',
          student_id: safeUpdatedUserInfo.student_id != null ? String(safeUpdatedUserInfo.student_id) : '',
        }));
        
        console.log(`[화면 업데이트 완료] 전체 업데이트 (필드: ${field}, DB 값: ${fieldData[field]})`);
      }
    } catch (error) {
      console.error(`[오류] 정보 업데이트 실패 (${field}):`, error);
      console.error(`[오류 상세]`, {
        message: error.message,
        code: error.code,
        details: error.details,
        hint: error.hint
      });
      
      if (error.message && error.message.includes('policy')) {
        alert('프로필 업데이트 권한이 없습니다. Supabase 대시보드에서 `users` 테이블의 RLS(Row Level Security) UPDATE 정책을 확인해주세요.');
      } else {
        alert(`정보 업데이트 중 오류가 발생했습니다: ${error.message || error}`);
      }
      // 오류 발생 시 편집 모드로 다시 돌아가기
      setEditingField(field);
      // 오류 발생 시 이전 값으로 롤백
      if (handleUserUpdate) {
        handleUserUpdate(userInfo);
      }
    }
  };

  const handleKeyDown = async (e, field) => {
    if (e.key === 'Enter' || e.keyCode === 13) {
      e.preventDefault();
      e.stopPropagation();
      // Enter 키를 누르면 저장하고 input 모드에서 나옴
      await handleSaveEdit(field);
    } else if (e.key === 'Escape' || e.keyCode === 27) {
      e.preventDefault();
      e.stopPropagation();
      // Escape 키를 누르면 취소하고 input 모드에서 나옴
      handleCancelEdit();
    }
  };

  // 배경 클릭 시 저장 처리
  const handleContainerClick = (e) => {
    // input 필드나 그 자식 요소를 클릭한 경우는 무시
    if (e.target.tagName === 'INPUT' || e.target.closest('input')) {
      return;
    }
    
    // 편집 중인 필드가 있으면 저장
    if (editingField) {
      handleSaveEdit(editingField);
    }
  };

  const handlePointChange = async (field, amount) => {
    if (!userInfo?.id) {
      alert("사용자 ID를 찾을 수 없어 포인트를 업데이트할 수 없습니다.");
      return;
    }

    if (userInfo.id === 'guest') {
      alert('게스트 모드에서는 프로필 이미지를 변경할 수 없습니다.');
      return;
    }

    // 세션 확인 및 갱신
    try {
      await ensureValidSession();
    } catch (sessionError) {
      console.error('[포인트 변경] 세션 오류:', sessionError);
      alert('세션 오류가 발생했습니다. 페이지를 새로고침해주세요: ' + sessionError.message);
      return;
    }

    const newAmount = Math.max(0, (points[field] || 0) + amount);
    const updatedPoints = {
      ...points,
      [field]: newAmount
    };

    setPoints(updatedPoints);

    try {
      const { data, error } = await supabase
        .from('users')
        .update({ [field]: newAmount })
        .eq('id', userInfo.id)
        .select();

      if (error) throw error;

      // 부모 컴포넌트에 업데이트 알림
      if (handleUserUpdate && data && data.length > 0) {
        const updatedUserInfo = { ...userInfo, ...data[0] };
        handleUserUpdate(updatedUserInfo);
      } else if (handleUserUpdate) {
        handleUserUpdate({ ...userInfo, [field]: newAmount });
      }

      console.log(`${field}가 성공적으로 업데이트되었습니다.`);
    } catch (error) {
      console.error(`포인트 업데이트 실패 (${field}):`, error);
      alert(`포인트 업데이트 중 오류가 발생했습니다: ${error.message || error}`);
      // 오류 발생 시 로컬 상태 롤백
      setPoints(prev => ({
        ...prev,
        [field]: (prev[field] || 0) - amount
      }));
    }
  };

  return (
    <div className="container" onClick={handleContainerClick}>
      <div className="profile-header">
        <h1 className="profile-title">마이페이지</h1>
        <p className="profile-date">{formattedDate}</p>
      </div>
      <div className='whiteBox'>
        <div className='profileBox'>
          <img src={profileImage || process.env.PUBLIC_URL + '/img/default-profile.png'} alt="프로필" className="profileImage" />
          <input type="file" accept="image/*" ref={fileInputRef} style={{ display: 'none' }} onChange={handleImageChange} />
        </div>
        <div className="editIconContainer" onClick={() => fileInputRef.current?.click()}>
          <img src={editIconPath} alt="Edit" className="editIcon" />
        </div>
        <div className='nameBox'>
          <div className='nameText'>이름</div>
          {editingField === 'name' ? (
            <input
              ref={nameInputRef}
              type="text"
              className='name'
              value={editValues.name}
              onChange={(e) => setEditValues({ ...editValues, name: e.target.value })}
              onBlur={() => handleSaveEdit('name')}
              onKeyDown={(e) => handleKeyDown(e, 'name')}
              onClick={(e) => e.stopPropagation()}
            />
          ) : (
            <div className='name' onDoubleClick={() => handleDoubleClick('name')} title="더블클릭하여 수정">
              {userInfo?.name != null ? String(userInfo.name) : '사용자'}
            </div>
          )}
        </div>
        <div className='studentInfoBox'>
          <div className='numberBox'>
            <div className='numberText'>학번</div>
            {editingField === 'student_id' ? (
              <input
                ref={studentIdInputRef}
                type="text"
                className='number'
                value={editValues.student_id}
                onChange={(e) => setEditValues({ ...editValues, student_id: e.target.value })}
                onBlur={() => handleSaveEdit('student_id')}
                onKeyDown={(e) => handleKeyDown(e, 'student_id')}
                onClick={(e) => e.stopPropagation()}
              />
            ) : (
              <div className='number' onDoubleClick={() => handleDoubleClick('student_id')} title="더블클릭하여 수정">
                {userInfo?.student_id != null ? String(userInfo.student_id) : '학번 없음'}
              </div>
            )}
          </div>
          <div className='roomBox'>
            <div className='roomText'>호실</div>
            {editingField === 'room_number' ? (
              <input
                ref={roomNumberInputRef}
                type="text"
                className='roomNum'
                value={editValues.room_number}
                onChange={(e) => setEditValues({ ...editValues, room_number: e.target.value })}
                onBlur={() => handleSaveEdit('room_number')}
                onKeyDown={(e) => handleKeyDown(e, 'room_number')}
                onClick={(e) => e.stopPropagation()}
              />
            ) : (
              <div className='roomNum' onDoubleClick={() => handleDoubleClick('room_number')} title="더블클릭하여 수정">
                {userInfo?.room_number != null ? String(userInfo.room_number) : '호실 없음'}
              </div>
            )}
          </div>
        </div>
        <div className='pointBox'>
          <div className='bonus'>
            <div className='pointText'>상점</div>
            <div className='bonusPlMa'>
              <img 
                src={minusIconPath} 
                alt="minus" 
                className="minusImage" 
                onClick={() => handlePointChange('merits', -0.5)} 
              />
              <div className='bonusPoints'>{points.merits}</div>
              <img 
                src={plusIconPath} 
                alt="plus" 
                className="plusImage" 
                onClick={() => handlePointChange('merits', 0.5)} 
              />
            </div>
          </div>
          <div className='penalty'>
            <div className='pointText'>벌점</div>
            <div className='penaltyPlMa'>
              <img 
                src={minusIconPath} 
                alt="minus" 
                className="minusImage" 
                onClick={() => handlePointChange('demerits', -0.5)} 
              />
              <div className='penaltyPoints'>{points.demerits}</div>
              <img 
                src={plusIconPath} 
                alt="plus" 
                className="plusImage" 
                onClick={() => handlePointChange('demerits', 0.5)} 
              />
            </div>
          </div>
          <div className='total'>
            <div className='pointText'>총합</div>
            <div className='totalPoints'>{points.merits - points.demerits}</div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ProfileDetail;