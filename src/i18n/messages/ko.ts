export const ko = {
  languageName: '한국어',
  meta: {
    title: '맵툴 - 전 세계 주소와 좌표 찾기',
    description:
      '지도를 눌러 위도와 경도, 도로명 주소와 지번 주소를 바로 확인하고 복사하세요. 한국과 전 세계 지도를 지원합니다.',
  },
  search: {
    placeholder: '주소, 장소, 좌표 검색',
    submit: '검색',
    clear: '지우기',
    searching: '검색 중…',
    empty: '검색 결과가 없습니다. 주소나 장소 이름을 다시 확인해 주세요.',
    unavailable: '지금은 검색할 수 없습니다. 좌표를 입력하면 바로 이동합니다.',
  },
  map: {
    label: '지도',
    hint: '지도를 누르면 주소와 좌표가 나옵니다.',
    locate: '내 위치로 이동',
    locationDenied: '위치 권한이 꺼져 있습니다. 기기 설정에서 허용해 주세요.',
    locationFailed: '현재 위치를 찾지 못했습니다. 잠시 후 다시 시도해 주세요.',
    useNaver: '네이버 지도로 보기',
    useWorld: '세계 지도로 보기',
    failed: '지도를 불러오지 못했습니다. 인터넷 연결을 확인해 주세요.',
    retry: '다시 시도',
  },
  result: {
    title: '선택한 위치',
    decimal: '위도, 경도',
    dms: '도분초',
    road: '도로명',
    parcel: '지번',
    english: '영문 주소',
    full: '주소',
    loading: '주소를 찾는 중…',
    empty: '이 위치에는 등록된 주소가 없습니다.',
    unavailable: '지금은 주소를 불러올 수 없습니다. 좌표는 그대로 쓸 수 있습니다.',
    copy: '복사',
    copied: '복사됨',
    close: '닫기',
  },
  notFound: {
    title: '페이지를 찾을 수 없습니다',
    back: '지도로 이동',
  },
  sources: '정보 제공',
};

export type Messages = typeof ko;
