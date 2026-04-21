
const STORAGE_KEYS = {
  office: "aeStudio.office",
  styles: "aeStudio.styles",
  receipt: "aeStudio.receipt",
  request: "aeStudio.request",
  templates: "aeStudio.templates",
  history: "aeStudio.history"
};

const LOGO_DATA_URI = "data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/4gIoSUNDX1BST0ZJTEUAAQEAAAIYAAAAAAIQAABtbnRyUkdCIFhZWiAAAAAAAAAAAAAAAABhY3NwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAQAA9tYAAQAAAADTLQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAlkZXNjAAAA8AAAAHRyWFlaAAABZAAAABRnWFlaAAABeAAAABRiWFlaAAABjAAAABRyVFJDAAABoAAAAChnVFJDAAABoAAAAChiVFJDAAABoAAAACh3dHB0AAAByAAAABRjcHJ0AAAB3AAAADxtbHVjAAAAAAAAAAEAAAAMZW5VUwAAAFgAAAAcAHMAUgBHAEIAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAFhZWiAAAAAAAABvogAAOPUAAAOQWFlaIAAAAAAAAGKZAAC3hQAAGNpYWVogAAAAAAAAJKAAAA+EAAC2z3BhcmEAAAAAAAQAAAACZmYAAPKnAAANWQAAE9AAAApbAAAAAAAAAABYWVogAAAAAAAA9tYAAQAAAADTLW1sdWMAAAAAAAAAAQAAAAxlblVTAAAAIAAAABwARwBvAG8AZwBsAGUAIABJAG4AYwAuACAAMgAwADEANv/bAEMACAYGBwYFCAcHBwkJCAoMFA0MCwsMGRITDxQdGh8eHRocHCAkLicgIiwjHBwoNyksMDE0NDQfJzk9ODI8LjM0Mv/bAEMBCQkJDAsMGA0NGDIhHCEyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMv/AABEIARIBEgMBIgACEQEDEQH/xAAcAAEAAgMBAQEAAAAAAAAAAAAABwgBBQYEAgP/xABSEAABAwIDBAUGBQ8LAwUAAAABAAIDBAUGBxESITFBE1FhcYEUIjeRobEyQlJ0swgVFiMkNWJzg5KywdLh8BczRFRVcoKTlKLRGDTxQ0VTVsL/xAAaAQEAAwEBAQAAAAAAAAAAAAAAAgMEAQUG/8QAJxEAAgIBBAAHAAMBAAAAAAAAAAECAxEEEiExBRMiMjNBURQjYYH/2gAMAwEAAhEDEQA/AJ4REVZYEREAREQBERAEREARE0KAInHkVjUdaYBlF+FXWUtDAZquoip4hxfM8MHrKj3Euc+G7M18Nvc66VWnCAaRA9rzx8NVZCqc/aiLmkdliXENDhixz3SukAjjHmt13yP5NHaStjSVDaujhqWDRkrGyNHY4aj3qomKsYXfF9w8ruc+01gPRQM3RxAb9AOZ7SrWYYc92FLQZN7zRQlx157AV9+ndUE32yELNzwbVERZC0IiIAiIgCIiAIiIAiIgCIiAIiIAiIgCIiAIiIAiIgCIiAJqFjtUW5nZp/Y1IbPZtmS5lussx3iAEbtOt371ZVXKyWIkZSUVlki3K9WyzQ9Lcq+npG6ajppA0nuHE+Cju856YboXuZbqepuTx8djeij173b/AGKvtwudddqp1TcKuapndvL5Ha6+HJeTwA7l6lXh8VzIyyvf0SzX5+X+dx8httvpW8jIHSuHjqAuVuGaOM7ltCW+TxNPxacNiHraNfauQRao6aqPSKnZJ/Z6Kuuq6+Tbq6uoqHc3SyOd7yvP27vBEVyio9Ect9hXTtMDqWzUNO5uy6KnYxw6iBoVUTClvN1xbaaHZ2hNVxtePwdoF3s1Vxh1chuXleJS5SNWnX2ZREXmGkIiIAiIgCIiAIiIAiIgCIiAIiIAiIgCIiAIiIAiIgCwSANSdAN513dqzr/AUO5w5ii3078N2ib7rmb91zNP8235IPWexWVVOyW1EZzUVyeynzYp35h3G2NkabZHTOjppflTRguJ7jvHgFX6vrZrjcKitqHF01RI6V5PWTw8F+LSY3BzDskHUHq6tP1r5Xu06eNXRinY5BERaCoIiIAnNER8AlTImymtxdPdHs1it8JDSRwkfoB/t2lYoeO5cRlThz7HcEUolZs1VZ90zajeNr4I9S7hfPaqzfY2ehVHbEIToiLMWHnqa2Ck/n3OY3TUu2HFoHaQNB4r6paumrWbdLUQzt+VE8OHsX7fxpruWruOHbVdH9JU0jBPyniJjlb3Pbo4etdWDjbNoi5KptmLLRo+zXaO6QA/9pdNBJp1NmaNdf72vevyt+YttNay232lqbFcidkQ1o8x5/BlHmkd5U/Lb6ObjskWGPbI0OY4Oa7eCDqD3dayoddkshERAEREAREQBERAEREAREQBERAE3Hii8tyr4LVbKq4VR2YKaJ0ryeoDVEm3hBvBxeZ+PmYPtHk9I4G7VTSIW/8AxN+Wf45qsMssk80k0r3Plkdtvc46kk8Vs8S3+qxNiCru1W4l87/NaT8Bg+C3wC1K9/S0KuH+mC2e5hERaioIiIAiIgC7nKzCBxTiyN1RGTb6EiaoJ4OO7ZZ3k7/Bcla7ZV3i509uoYjJVTuDY2j3nsCtlgvCtNhDDkFtgAdLpt1Eum+SQ8Sses1Hlx2rtl9Ne55Z0AGm7cAOQ9yyiLwjaEREAREQBa682K14goHUV0oo6qB2u6Qalva08QVsURNro41kiSvsOLcuNqswvVS3WxNO1Jbag9I+NvPZPHTuXW4PzEsmMYgynl8muDRo+jmIDweez8rwXXKMMfZWtu0rr5hx/kV6j8/SM7LZiP0Xe9aIyjZxLhkGnHlEn6jrRRDgLNiSatGH8WN8muLHdEKlw2dpw5PHxT28DopdBBGoIOu9V2VSg8MlGSkZRNUVRIIiLoCIiAIiIAiIgCIiAcwowzzu7qDA8dDG4h9fUNjd/caNo+0NHipIrKuCgop6ypeGQQMMkjjyAGqgrO67018s+FbhQTdJR1DKh7T2/a+PbxWnSxzYvwqtliLIdPhv/j+O5YRF9AYAiIgCIiAIi+o4nzPbHHG6R7zsta0alx6h1pnHLOpHe5YYofYryylt9hir7pXPETJnTFrmNJ1IG7cN2vgrPt2tBtAB3PQ67+9RplVl39i9EbrcmA3eqZuBAJgYfijtOi7a9jEHRw/WA2wPBPSiuDyCOWmyvB1U42Wek21JxjybZPAqPrtdczLVSvqBaLDXRsG04UssgcAOejz7t64H/qAu7dQ6xUIPPz3DQ8FXHTzn7STsS7J/8D6kUR4WzCxzjMyOtFitEcETtl9RUyPDGu04aDeePIKRLEMRaTG/m167uiFAH6Dr12lCdTh2SUsm4REVZIIiIAnDgiICN8zstafFVFJcrdE1l6ibrruAqAPiu7eGh7FymWGZ1RR1jcM4lle1od0VPUS7nRuHxH9nUVOahfObL8VEEmKLZADNGNa2Jg/nB8sdo/WtdFimvLn/AMKZxcXuRM4IIGnBZUP5PZhuucLcOXacuq4m/cs7zvlZ8knrHJS+FRbU65YZZCSksmURFWSCIiAIiIAiIgCIsO4E9QQESZ64ldQ2GlsVO8tfcCXznmImncPE6HwKg83aSXDgtEp8yGo8ogPJhI0e0dhOh8F0mbV3ddsxbkNT0dI4UrByGxuPt19S4he9paVGtGC2bcgmmpA60W8wpYBiC8dDM8xUFPGaismHxIWjU6dp4DtK0ykorLK0ss87aI0VqjuVQGh1SS2ljdzA3GTuHAdZO7XQrV/xqea2d+uxvV2kqmxiGnaBFTwt4RRN+A0eHHtJWsSGcZYfARF9R7BkaJXObHqNpzG7TgOwEjepM4ftRUNVcqyKkoqd9RUSuDWRtGup7exWKy4yqp8MFl0uwZUXcjVo4sg4bgOvt71+WUDcMvpJzYLTcGyRDZnuVbFGDI46ea0hxPqGm5SiF42q1UpPYuDZVUsZM9+/tREXnmgf8hU+xvTx0uOb5DENGCtkIHedVcE8u8e9VCx/6QL787et+g9zM9/RP+TUDYcsbbI0AOmfM956yJHN9zV3y4fJ/wBFlm/L/TPXcLJc8zZdD2hERVkgiIgCIiAL5kY2SNzHtDmuGjmkagjmPUvpETwCq+YWF6jAmMumonPjpZHmpopWbtjf8HwKn7AGLYsYYahrdQK2PSKqjHxZAOI7DxXnzMwqMU4OqIYmg1tN90Ux0+MAdW9xGvsUEZXYrdhTF8PSuc2hrSKepaT8Hf5ru9p3d2q9LH8in/UZ/jn/AIWpRYaQRtAgg8x1fx71leaaEEREAREQBERAFg8D3LK89e90duqXs+E2Jxb36LsVmSD6KZ3SsfcbrWVr/hVE75T/AInEryIOAPWB7kX00FiKPNfY8NezrUjXqFuDMtKS0fBu1/0qaw82QD4LPHd6lpcuMOHE2NaKle0mmhPlE55bDT+s6L4zEvgxBji41bDrBG/oIRyDWbtyon67FD8JriOTltdd/sREWoqC9NuoZ7pcqagpml01TK2JgHWTovMpdyJwz5be58QVDNYaFvRwajjK7ifAa+tU32KuDkThHdIm3DdipsN4fpLVSNAjgZoTzc/4zj4rap2IvnJSbeWeglhBERcOg8u8e9VDx/6QL787ereHl3j3qoWYB0x/fdf625b9B7mZ7+kWFyf9Flm/L/TPXceBUN5dZk4Ww9gG2W26XF0FTD0u2zyeRwGsryPODSDu6iuo/liwN/a7/wDSy/sqiyqbm8IsjJJHeeBTwXB/yx4G/td/+kl/ZQ5xYGB33d476WX9lQ8mf4S3xO88CngVwf8ALJgT+2D/AKWX9lP5ZMCf2w7/AEsv7K55M/wb0d54FFwhziwOP/dnjvpJf2VtcP5gYZxRcHUFouJnqWxmQsML2eaCAd7gBzCOqaWWgppnTIiKokDw4a9nWqo5oYdGHccV0EbS2mqvumHTkHa8O4gq1yh7PyyieyW69Mbq+lmMMhHNjxqPURp4rZorNtmP0pujmOTqcqMSnEeCKczODqui+5p+s6fBPiF3CrfkbfDb8ZyWySQiK5QlgGu7pGjaafUHBWP6vWo6qvZY0SqlmJlERZiwIiIAiIgCIiAIiIAiIgCIiAIiIAiIgCIiAIiIAiIgC/OdnS08rPlMI9i/RDwXYvDD6KQuaWOc124tOnqWNNVu8YUH1sxneaLYLWxVkgYD8kuJb7CFpN/LjyX0sJehM81r1YJhy/j+xfKjEWK3N0nqR0FO48dkHYBHe5x9Sh7fxJ1ceJ6z1qbMzmtwzlVhvDTPNklc18unPYbtP/wBzx6lCao03qzN/bJ2cYQRFsbNYrniCvbRWujkqZnEahg3N7SeAHetLaSyytLJ8Wi01d7u1NbaGMvqah4awdXb3DircYWw9T4Ww7SWim3iFnnv5yPPwnHvK5zLrLqkwbSmpnLKq7yjSWoG9sf4LeocNV3gXiazUeZLC6NlNe1ZYREWEvCIi6AeXePeqh4+0/lAvuv8AW3q3h5d496qFj/0gX3529btD7mZ7+idMsrHbLzlNaYrlQwVIf0wc57Br/OvGuvHUKBsZ2FmGcX3G0xkmKF4dFrxDHDaHsIVisnvRZZu+f6Z6hTOQAZnXPTmyH6Jqt08n5zRGxLYmeDLrB7caYnFBNI6OkhjM85adCWggaDtJPsVhKLLHBtDEGR2GmfoNC6bV7j36qL/qfd9+vB0/ozNOzzlPyp1dklZhMnTFbcnOfYDhL/69b/8AJ/evymy7whPEY3YeoQ08dlmyfWF1CLJ5k19lu1EH43yRggoZ6/C73gxjbdRSu1DgOOy7r7CuZyP1ZmNsODgRSyghw3ggt4qyp6xxG9RPR2KOyZ/9LTs2ILhQyTho4B2nnLXXe5VuEiqVaUk0Sz38UTmixfZeFzGYls+u+X96pQNX+TmVn95nnD3Lp1+NXC2po54HfBkjcw9xaQpVvEkzkllFNLLcZLTe6C5REh9NPHKAOwgkeI3K50UrJomSxnVkjQ5p6wQCPeqT1ERhnlhducx7mHs36K2+X9e654BslU92080rWOPazVp9y9HXxylIz0Plo6REReYaQiIgCIiALy3KtZbbZVV0jXPZTQvmc1vEhoJIHqXqX41dO2rop6d41ZLG5ju4jRdj2GVyzoo6abEFDiG3yNlobpTBwlZwL27jr1HQt4ri8KW8XTFtoonDVk1XG13a3aGvs1R1zqaO0VmHatvSU7Zi+Jhd/wBvM0lpLewjUEdy32UlMKnM206jUR9LL4iNxHt0XuxzCh5MPczoM+q0zYvoaIHzKajDtOpznO/U1qild1nBU+UZm3RoOrYmxRt/MB95K4UKzTLFSIWe4ezv3KRMv8sLli1oqq2SWis2o1J1Dpz1NHIdq9mVuWTsSytvN2YW2mJ/2uMjfUuH/wCf3KxkUTIYmRRMayNjdlrGjQNHUFk1erx6Il1VWeWeCyWG24etzKG10jKeBg0Gm9zu0nmVskReQ228s14CIiAIiIAeXePeqhY/9IF9+dvVvTy7x71ULH/pAvvzt63aH3Mz39FhcnvRZZvy/wBM9QpnJ6Trl+Lh+japryf9Flm/L/TPUKZyek65fi4fo2qen+dnLPjR0v1Pn39vHzZn6Sn5QD9T59/bx82Z+kp+WfWfKWU+0IiLMWhaqqsNNVYjob498gqaKGSFjRpsuD9Nde7RbXciJtDGQiIuAIUQrq7DKZ4ijEOJrrEODKyZo8HEe9WJyUqTPlvTRk69BPLGPztr3OCrxiV7ZMVXh7Tq19bO4Hs2yVPOQ0m3gSpb8i4SN/2MXsaxf0IyUv1kooiLxzWEREAREQBYJIGo5b1lP/KIFTMy7WbTmFeIAzZjfOZ2Dsfv/wCVuckgDmPBqOFNLp6lvs/rT0V2tN2YNRPC6nee1h1HrBPqXPZKyNZmPTA/Hp5QPzdfcF7e/dpsmLGLDU5mSGXMi+OI/pGz4BrV9ZeYMlxniNlM5pFBBpJVv4aN+SO0rOZ0Do8y73EzUkztIHaWtI94VgsuMKNwlhOnpXtHlk46aqfpvLzwHgFG2/y6El2zsYbp8nUUlLDRUkVNTRNigiYGRxt4NA4BfsiLx3zybEsBERcAREQBERADy7x71ULH/pAvvzt6t6eXePeqh4/9IF9+dvW7Q+5me/osJk/6LLN+X+meoUzk9J1y/Fw/RtU15P8Aoss35f6Z6hTOX0nXL8XD9G1T0/zs5Z8aOk+p8+/t4+bM/SU/qr2VmNbbgq53CpucVTIyohaxvk7A7QhxPMhSec+cJn+iXX/Ij/bVeqqlKxtIlVJKJKW/qPqRRYc+cKNBLaK7OPZBH+2tLd/qgIDC5lls8hmI82Sqe3ze3ZbqqI6eyTxgm7Io7usxDUDNW12CCp0pjQyzVMWgPnfF3+tdlv5quWU1zrL3mw+5XCYzVM1PM57jy3DQDs3qxq7fXse0Vy3LIREVBYF8yPEcb3ng1pPqC+lpMY14tmDLzWbWy6Okk2D+GWkN9pAUoLMkjknhFQ6+oFVX1VQ0bppXv8CSfcrF5FxbGAJHEabddI7v81g/UVW1oGoHLUepWjyeozSZZ2xxBDpzJMfFx09mi9bW8UpGSnmeTu0RF45sCIiAIiIAiIgI+zntP1yy9qZmM2pKGVlS3TjoDsu9jifBQflfV+RZkWSUnRr5jF37TC0fpBWouFHHcbdU0UwBjqInRO1HyhoqfRCow1iWKRzSJbdWjdrxdFJw8dAvT0kt1UoGa1YkmTJcMKi7/VDOkmj1po6eKvk1G5waAwetw9imUEnivFTUtJJWG7RtDpqinjj6TrYCXN/TPqXuWG2xywn9F0I45CIiqJhERAEREARE1XADy7x71ULH+/MC+gf1x48QdPereqneJnPueNbv0Gr31FfM1mnxtp5A9636Htsov5SRZDKaJ0WWFla4aEtld4GV5HsIUIZy+k25fi4fomqyVgtos9gt9ubu8npmREdoG/2lVtzl9J1x/Fw/RtUtK83s5bxBG/yFpKarvl3bU00UwbTMLekYHAed2qdvrNa/7No/8hqg/wCp8+/t4+bM/SU/KrVyatfJKlLaeB1ktTm6G10JHUadpXP3vLLCd8p3xzWmGnldwmpm9G5p6xouvTXTlqs6sknlMtcUQFgLDVTg7Os2mof0g8lkdDLpp0kZG49+5T6uUuWH6qfMax32GNhp6amngnfqNRqPN3cTvJ4Lq1O6ze02RhHbwERFSTCi/PO7CiwPHQNd9sr6hrHAcdhurj7Q31qUFWnOu/C7Y3dQxP1gtsYiGnAvO93q3BatHDfaiq2WIkbkF3Dif1q5GGLebVha10DhsugpI2OHUdN/tVVsDWj6+Y2tFAWlzH1DXSD8BvnO9gVvhv38OpafEZ8qJVp19mURF5hqCIiAIiIAiIgHcq6Zy4ebQ3youMbS2KomZIdBuBljIP0JPirF81xOa1mbdsvbmWsBnp2tqGO03jYdqfYXetaNNZssRXbHKPrKq9/XzL+3Pe7anpm+TS794LeHrBC7RV3yLxH5BiWeyzPIhuLA6LqErRqPWC71Kw4OoHdqmpr2WMVPMTKIizlgREQBP/CIf16oCEMWZ23K1Ymq7darbRupqSUxOdUbRc9w46aEaKSMD40o8bWQVsDRFURnYqICdTG7sPUuNxrktFiC6z3W01zaOoqHF8sMzdWOceJ3cFpsN5TY6wzcjWWy/W2lc8bL9lz5A5vUWlmnIc1tlGmVfHDKE5xfJLGK77T4dwxX3SeRrOhid0ep+E8ghoHioVybwPUXa8NxRc4nCjp3l9O143yyneTv5DVSQMuprxVwVWMb5NejCdqOlbGIadp6ywcT29q7mGGKnhZFDG2ONg2WMaNA0dQVSsVcHGPbJuO55Z98z71VzOX0nXH8XD9G1WjVXM5fSdcf7kP0TVbofkI3+06X6nz7+3j5sz9JT8oB+p9+/t5+bM/SU/KGs+VnafaERFlLQiIuAIie/qXQaXFl/hwzhiuu0pGsEf2tp+M87mj1qoFTUTVdVNU1Dy6aZ5ke4/KJ1KlDOrGIu95Zh+jkDqShdtSuB3Pm/dvHiougglqqmOngY580rgxjRxLid3tXt6Kry690jHdLdLCJlyCsG3UXG/ys3RtFLAT1ne8ju0A8VOq0eEMPQ4XwvRWqIb4mayO+XId7j61vF5Wos8yxs01xxEIiKkmEREAREQBERcAX41dMyso56WXfHNG6NwPU4afrX7IeHtXU8PIZTPWqw1iT7Vqypt9UQ3fv1a7h6tB4q3lju0F9sdFdKcgx1UTZN3Ikbx4FVyzms/1pzAqJ427MddG2pbu3bW8O9oUl5DzTyYGqY5JC6GGufHC0/FbstPvK9PVJWVRmZqniTRKSL8KSsp6+lZU0kzJoHjVsjDqCv31XmGkIiIAiIgCIiAIiIAiIgIkz6svleG6K8Mb59FNsSEco38/AgDxWyySpnRZctf8EzVMriRy4N1/2rtMS2hl+w3cLXINRUQuaOw8R7QFocqaSSgy2tVNI3SVvS7eo369K9avN/p2lWz15Ijst/vmUOK5rRd43TWyV22+NvAgnXpI+0cwrBWq70F7t8dfbqqOpppBqHsPv6j2LVYxwdbsY2d1FWDo5W6up6hvwonadfV2Kv0FXinKLE7qdw+1uOrozr0FSzrHUfarFGN8fTxIjlwfPRaNFyOD8w7JjCHZppvJ69o+2Uk50e3u5OHcuuWOcHB4ZdGSfQREUDoREXQFgjXeQNe3esomRgaDTgE0CIu7mMIad3qWNOz2LKJljCPktBaRoN/ZxX1zJRYJABJ3AcdeS5ls5wZ4cVz2L8Y2zB1qfWVz9qY7oadp8+R3dyG7idy5XHOblrw4ySitL2V103t8zfFD2uPM9gVerxeK+/XB9fc6p9TUP4lx3N7GjqW7TaOU3mXRTZco8I92KcVXPF13dX3GXUbxDC34MTeoDrWtttuq7xcIaChhdNUzuDWtHbzPYF9Wu1Vt7uUVvt9O6eplOgY0cO09Q7SrM5eZc0mC6Pp5iyou8zdJp9NzPwWDkNwXoXXQohhdlEIObyz2YAwRT4KsogBEtfOA+qn+U7qHYF1n8ap6/FZXhzk5PczbGOFgIiKJ0IiIAiIgCIiAIiIgCIiAIiIAiIgCIiAIiIAiIgCIiAJqFjtUW5nZp/Y1IbPZtmS5lussx3iAEbtOt371ZVXKyWIkZSUVlki3K9WyzQ9Lcq+npG6ajppA0nuHE+Cju856YboXuZbqepuTx8djeij173b/AGKvtwudddqp1TcKuapndvL5Ha6+HJeTwA7l6lXh8VzIyyvf0SzX5+X+dx8httvpW8jIHSuHjqAuVuGaOM7ltCW+TxNPxacNiHraNfauQRao6aqPSKnZJ/Z6Kuuq6+Tbq6uoqHc3SyOd7yvP27vBEVyio9Ect9hXTtMDqWzUNO5uy6KnYxw6iBoVUTClvN1xbaaHZ2hNVxtePwdoF3s1Vxh1chuXleJS5SNWnX2ZREXmGkIiIAiIgCIiAIiIAiIgCIiAIiIAiIgCIiAIiIAiIgCwSANSdAN513dqzr/AUO5w5ii3078N2ib7rmb91zNP8235IPWexWVVOyW1EZzUVyeynzYp35h3G2NkabZHTOjppflTRguJ7jvHgFX6vrZrjcKitqHF01RI6V5PWTw8F+LSY3BzDskHUHq6tP1r5Xu06eNXRinY5BERaCoIiIAnNER8AlTImymtxdPdHs1it8JDSRwkfoB/t2lYoeO5cRlThz7HcEUolZs1VZ90zajeNr4I9S7hfPaqzfY2ehVHbEIToiLMWHnqa2Ck/n3OY3TUu2HFoHaQNB4r6paumrWbdLUQzt+VE8OHsX7fxpruWruOHbVdH9JU0jBPyniJjlb3Pbo4etdWDjbNoi5KptmLLRo+zXaO6QA/9pdNBJp1NmaNdf72vevyt+YttNay232lqbFcidkQ1o8x5/BlHmkd5U/Lb6ObjskWGPbI0OY4Oa7eCDqD3dayoddkshERAEREAREQBERAEREAREQBERAE3Hii8tyr4LVbKq4VR2YKaJ0ryeoDVEm3hBvBxeZ+PmYPtHk9I4G7VTSIW/8AxN+Wf45qsMssk80k0r3Plkdtvc46kk8Vs8S3+qxNiCru1W4l87/NaT8Bg+C3wC1K9/S0KuH+mC2e5hERaioIiIAiIgC7nKzCBxTiyN1RGTb6EiaoJ4OO7ZZ3k7/Bcla7ZV3i509uoYjJVTuDY2j3nsCtlgvCtNhDDkFtgAdLpt1Eum+SQ8Sses1Hlx2rtl9Ne55Z0AGm7cAOQ9yyiLwjaEREAREQBa682K14goHUV0oo6qB2u6Qalva08QVsURNro41kiSvsOLcuNqswvVS3WxNO1Jbag9I+NvPZPHTuXW4PzEsmMYgynl8muDRo+jmIDweez8rwXXKMMfZWtu0rr5hx/kV6j8/SM7LZiP0Xe9aIyjZxLhkGnHlEn6jrRRDgLNiSatGH8WN8muLHdEKlw2dpw5PHxT28DopdBBGoIOu9V2VSg8MlGSkZRNUVRIIiLoCIiAIiIAiIgCIiAcwowzzu7qDA8dDG4h9fUNjd/caNo+0NHipIrKuCgop6ypeGQQMMkjjyAGqgrO67018s+FbhQTdJR1DKh7T2/a+PbxWnSxzYvwqtliLIdPhv/j+O5YRF9AYAiIgCIiAIi+o4nzPbHHG6R7zsta0alx6h1pnHLOpHe5YYofYryylt9hir7pXPETJnTFrmNJ1IG7cN2vgrPt2tBtAB3PQ67+9RplVl39i9EbrcmA3eqZuBAJgYfijtOi7a9jEHRw/WA2wPBPSiuDyCOWmyvB1U42Wek21JxjybZPAqPrtdczLVSvqBaLDXRsG04UssgcAOejz7t64H/qAu7dQ6xUIPPz3DQ8FXHTzn7STsS7J/8D6kUR4WzCxzjMyOtFitEcETtl9RUyPDGu04aDeePIKRLEMRaTG/m167uiFAH6Dr12lCdTh2SUsm4REVZIIiIAnDgiICN8zstafFVFJcrdE1l6ibrruAqAPiu7eGh7FymWGZ1RR1jcM4lle1od0VPUS7nRuHxH9nUVOahfObL8VEEmKLZADNGNa2Jg/nB8sdo/WtdFimvLn/AMKZxcXuRM4IIGnBZUP5PZhuucLcOXacuq4m/cs7zvlZ8knrHJS+FRbU65YZZCSksmURFWSCIiAIiIAiIgCIsO4E9QQESZ64ldQ2GlsVO8tfcCXznmImncPE6HwKg83aSXDgtEp8yGo8ogPJhI0e0dhOh8F0mbV3ddsxbkNT0dI4UrByGxuPt19S4he9paVGtGC2bcgmmpA60W8wpYBiC8dDM8xUFPGaismHxIWjU6dp4DtK0ykorLK0ss87aI0VqjuVQGh1SS2ljdzA3GTuHAdZO7XQrV/xqea2d+uxvV2kqmxiGnaBFTwt4RRN+A0eHHtJWsSGcZYfARF9R7BkaJXObHqNpzG7TgOwEjepM4ftRUNVcqyKkoqd9RUSuDWRtGup7exWKy4yqp8MFl0uwZUXcjVo4sg4bgOvt71+WUDcMvpJzYLTcGyRDZnuVbFGDI46ea0hxPqGm5SiF42q1UpPYuDZVUsZM9+/tREXnmgf8hU+xvTx0uOb5DENGCtkIHedVcE8u8e9VCx/6QL787et+g9zM9/RP+TUDYcsbbI0AOmfM956yJHN9zV3y4fJ/wBFlm/L/TPXcLJc8zZdD2hERVkgiIgCIiAL5kY2SNzHtDmuGjmkagjmPUvpETwCq+YWF6jAmMumonPjpZHmpopWbtjf8HwKn7AGLYsYYahrdQK2PSKqjHxZAOI7DxXnzMwqMU4OqIYmg1tN90Ux0+MAdW9xGvsUEZXYrdhTF8PSuc2hrSKepaT8Hf5ru9p3d2q9LH8in/UZ/jn/AIWpRYaQRtAgg8x1fx71leaaEEREAREQBERAFg8D3LK89e90duqXs+E2Jxb36LsVmSD6KZ3SsfcbrWVr/hVE75T/AInEryIOAPWB7kX00FiKPNfY8NezrUjXqFuDMtKS0fBu1/0qaw82QD4LPHd6lpcuMOHE2NaKle0mmhPlE55bDT+s6L4zEvgxBji41bDrBG/oIRyDWbtyon67FD8JriOTltdd/sREWoqC9NuoZ7pcqagpml01TK2JgHWTovMpdyJwz5be58QVDNYaFvRwajjK7ifAa+tU32KuDkThHdIm3DdipsN4fpLVSNAjgZoTzc/4zj4rap2IvnJSbeWeglhBERcOg8u8e9VDx/6QL787ereHl3j3qoWYB0x/fdf625b9B7mZ7+kWFyf9Flm/L/TPXceBUN5dZk4Ww9gG2W26XF0FTD0u2zyeRwGsryPODSDu6iuo/liwN/a7/wDSy/sqiyqbm8IsjJJHeeBTwXB/yx4G/td/+kl/ZQ5xYGB33d476WX9lQ8mf4S3xO88CngVwf8ALJgT+2D/AKWX9lP5ZMCf2w7/AEsv7K55M/wb0d54FFwhziwOP/dnjvpJf2VtcP5gYZxRcHUFouJnqWxmQsML2eaCAd7gBzCOqaWWgppnTIiKokDw4a9nWqo5oYdGHccV0EbS2mqvumHTkHa8O4gq1yh7PyyieyW69Mbq+lmMMhHNjxqPURp4rZorNtmP0pujmOTqcqMSnEeCKczODqui+5p+s6fBPiF3CrfkbfDb8ZyWySQiK5QlgGu7pGjaafUHBWP6vWo6qvZY0SqlmJlERZiwIiIAiIgCIiAIiIAiIgCIiAIiIAiIgCIiAIiIAiIgC/OdnS08rPlMI9i/RDwXYvDD6KQuaWOc124tOnqWNNVu8YUH1sxneaLYLWxVkgYD8kuJb7CFpN/LjyX0sJehM81r1YJhy/j+xfKjEWK3N0nqR0FO48dkHYBHe5x9Sh7fxJ1ceJ6z1qbMzmtwzlVhvDTPNklc18unPYbtP/wBzx6lCao03qzN/bJ2cYQRFsbNYrniCvbRWujkqZnEahg3N7SeAHetLaSyytLJ8Wi01d7u1NbaGMvqah4awdXb3DircYWw9T4Ww7SWim3iFnnv5yPPwnHvK5zLrLqkwbSmpnLKq7yjSWoG9sf4LeocNV3gXiazUeZLC6NlNe1ZYREWEvCIi6AeXePeqh4+0/lAvuv8AW3q3h5d496qFj/0gX3529btD7mZ7+idMsrHbLzlNaYrlQwVIf0wc57Br/OvGuvHUKBsZ2FmGcX3G0xkmKF4dFrxDHDaHsIVisnvRZZu+f6Z6hTOQAZnXPTmyH6Jqt08n5zRGxLYmeDLrB7caYnFBNI6OkhjM85adCWggaDtJPsVhKLLHBtDEGR2GmfoNC6bV7j36qL/qfd9+vB0/ozNOzzlPyp1dklZhMnTFbcnOfYDhL/69b/8AJ/evymy7whPEY3YeoQ08dlmyfWF1CLJ5k19lu1EH43yRggoZ6/C73gxjbdRSu1DgOOy7r7CuZyP1ZmNsODgRSyghw3ggt4qyp6xxG9RPR2KOyZ/9LTs2ILhQyTho4B2nnLXXe5VuEiqVaUk0Sz38UTmixfZeFzGYls+u+X96pQNX+TmVn95nnD3Lp1+NXC2po54HfBkjcw9xaQpVvEkzkllFNLLcZLTe6C5REh9NPHKAOwgkeI3K50UrJomSxnVkjQ5p6wQCPeqT1ERhnlhducx7mHs36K2+X9e654BslU92080rWOPazVp9y9HXxylIz0Plo6REReYaQiIgCIiALy3KtZbbZVV0jXPZTQvmc1vEhoJIHqXqX41dO2rop6d41ZLG5ju4jRdj2GVyzoo6abEFDiG3yNlobpTBwlZwL27jr1HQt4ri8KW8XTFtoonDVk1XG13a3aGvs1R1zqaO0VmHatvSU7Zi+Jhd/wBvM0lpLewjUEdy32UlMKnM206jUR9LL4iNxHt0XuxzCh5MPczoM+q0zYvoaIHzKajDtOpznO/U1qild1nBU+UZm3RoOrYmxRt/MB95K4UKzTLFSIWe4ezv3KRMv8sLli1oqq2SWis2o1J1Dpz1NHIdq9mVuWTsSytvN2YW2mJ/2uMjfUuH/wCf3KxkUTIYmRRMayNjdlrGjQNHUFk1erx6Il1VWeWeCyWG24etzKG10jKeBg0Gm9zu0nmVskReQ228s14CIiAIiIAeXePeqhY/9IF9+dvVvTy7x71ULH/pAvvzt63aH3Mz39FhcnvRZZvy/wBM9QpnJ6Trl+Lh+japryf9Flm/L/TPUKZyek65fi4fo2qen+dnLPjR0v1Pn39vHzZn6Sn5QD9T59/bx82Z+kp+WfWfKWU+0IiLMWhaqqsNNVYjob498gqaKGSFjRpsuD9Nde7RbXciJtDGQiIuAIUQrq7DKZ4ijEOJrrEODKyZo8HEe9WJyUqTPlvTRk69BPLGPztr3OCrxiV7ZMVXh7Tq19bO4Hs2yVPOQ0m3gSpb8i4SN/2MXsaxf0IyUv1kooiLxzWEREAREQBYJIGo5b1lP/KIFTMy7WbTmFeIAzZjfOZ2Dsfv/wCVuckgDmPBqOFNLp6lvs/rT0V2tN2YNRPC6nee1h1HrBPqXPZKyNZmPTA/Hp5QPzdfcF7e/dpsmLGLDU5mSGXMi+OI/pGz4BrV9ZeYMlxniNlM5pFBBpJVv4aN+SO0rOZ0Do8y73EzUkztIHaWtI94VgsuMKNwlhOnpXtHlk46aqfpvLzwHgFG2/y6El2zsYbp8nUUlLDRUkVNTRNigiYGRxt4NA4BfsiLx3zybEsBERcAREQBERADy7x71ULH/pAvvzt6t6eXePeqh4/9IF9+dvW7Q+5me/osJk/6LLN+X+meoUzk9J1y/Fw/RtU15P8Aoss35f6Z6hTOX0nXL8XD9G1T0/zs5Z8aOk+p8+/t4+bM/SU/qr2VmNbbgq53CpucVTIyohaxvk7A7QhxPMhSec+cJn+iXX/Ij/bVeqqlKxtIlVJKJKW/qPqRRYc+cKNBLaK7OPZBH+2tLd/qgIDC5lls8hmI82Sqe3ze3ZbqqI6eyTxgm7Io7usxDUDNW12CCp0pjQyzVMWgPnfF3+tdlv5quWU1zrL3mw+5XCYzVM1PM57jy3DQDs3qxq7fXse0Vy3LIREVBYF8yPEcb3ng1pPqC+lpMY14tmDLzWbWy6Okk2D+GWkN9pAUoLMkjknhFQ6+oFVX1VQ0bppXv8CSfcrF5FxbGAJHEabddI7v81g/UVW1oGoHLUepWjyeozSZZ2xxBDpzJMfFx09mi9bW8UpGSnmeTu0RF45sCIiAIiIAiIgI+zntP1yy9qZmM2pKGVlS3TjoDsu9jifBQflfV+RZkWSUnRr5jF37TC0fpBWouFHHcbdU0UwBjqInRO1HyhoqfRCow1iWKRzSJbdWjdrxdFJw8dAvT0kt1UoGa1YkmTJcMKi7/VDOkmj1po6eKvk1G5waAwetw9imUEnivFTUtJJWG7RtDpqinjj6TrYCXN/TPqXuWG2xywn9F0I45CIiqJhERAEREARE1XADy7x71ULH+/MC+gf1x48QdPereqneJnPueNbv0Gr31FfM1mnxtp5A9636Htsov5SRZDKaJ0WWFla4aEtld4GV5HsIUIZy+k25fi4fomqyVgtos9gt9ubu8npmREdoG/2lVtzl9J1x/Fw/RtUtK83s5bxBG/yFpKarvl3bU00UwbTMLekYHAed2qdvrNa/7No/8hqg/wCp8+/t4+bM/SU/KrVyatfJKlLaeB1ktTm6G10JHUadpXP3vLLCd8p3xzWmGnldwmpm9G5p6xouvTXTlqs6sknlMtcUQFgLDVTg7Os2mof0g8lkdDLpp0kZG49+5T6uUuWH6qfMax32GNhp6amngnfqNRqPN3cTvJ4Lq1O6ze02RhHbwERFSTCi/PO7CiwPHQNd9sr6hrHAcdhurj7Q31qUFWnOu/C7Y3dQxP1gtsYiGnAvO93q3BatHDfaiq2WIkbkF3Dif1q5GGLebVha10DhsugpI2OHUdN/tVVsDWj6+Y2tFAWlzH1DXSD8BvnO9gVvhv38OpafEZ8qJVp19mURF5hqCIiAIiIAiIgHcq6Zy4ebQ3youMbS2KomZIdBuBljIP0JPirF81xOa1mbdsvbmWsBnp2tqGO03jYdqfYXetaNNZssRXbHKPrKq9/XzL+3Pe7anpm+TS794LeHrBC7RV3yLxH5BiWeyzPIhuLA6LqErRqPWC71Kw4OoHdqmpr2WMVPMTKIizlgREQBP/CIf16oCEMWZ23K1Ymq7darbRupqSUxOdUbRc9w46aEaKSMD40o8bWQVsDRFURnYqICdTG7sPUuNxrktFiC6z3W01zaOoqHF8sMzdWOceJ3cFpsN5TY6wzcjWWy/W2lc8bL9lz5A5vUWlmnIc1tlGmVfHDKE5xfJLGK77T4dwxX3SeRrOhid0ep+E8ghoHioVybwPUXa8NxRc4nCjp3l9O143yyneTv5DVSQMuprxVwVWMb5NejCdqOlbGIadp6ywcT29q7mGGKnhZFDG2ONg2WMaNA0dQVSsVcHGPbJuO55Z98z71VzOX0nXH8XD9G1WjVXM5fSdcf7kP0TVbofkI3+06X6nz7+3j5sz9JT8oB+p9+/t5+bM/SU/KGs+VnafaERFlLQiIuAIie/qXQaXFl/hwzhiuu0pGsEf2tp+M87mj1qoFTUTVdVNU1Dy6aZ5ke4/KJ1KlDOrGIu95Zh+jkDqShdtSuB3Pm/dvHiougglqqmOngY580rgxjRxLid3tXt6Kry690jHdLdLCJlyCsG3UXG/ys3RtFLAT1ne8ju0A8VOq0eEMPQ4XwvRWqIb4mayO+XId7j61vF5Wos8yxs01xxEIiKkmEREAREQBERcAX41dMyso56WXfHNG6NwPU4afrX7IeHtXU8PIZTPWqw1iT7Vqypt9UQ3fv1a7h6tB4q3lju0F9sdFdKcgx1UTZN3Ikbx4FVyzms/1pzAqJ427MddG2pbu3bW8O9oUl5DzTyYGqY5JC6GGufHC0/FbstPvK9PVJWVRmZqniTRKSL8KSsp6+lZU0kzJoHjVsjDqCv31XmGkIiIAiIgCIiAIiIAiIgIkz6svleG6K8Mb59FNsSEco38/AgDxWyySpnRZctf8EzVMriRy4N1/2rtMS2hl+w3cLXINRUQuaOw8R7QFocqaSSgy2tVNI3SVvS7eo369K9avN/p2lWz15Ijst/vmUOK5rRd43TWyV22+NvAgnXpI+0cwrBWq70F7t8dfbqqOpppBqHsPv6j2LVYxwdbsY2d1FWDo5W6up6hvwonadfV2Kv0FXinKLE7qdw+1uOrozr0FSzrHUfarFGN8fTxIjlwfPRaNFyOD8w7JjCHZppvJ69o+2Uk50e3u5OHcuuWOcHB4ZdGSfQREUDoREXQFgjXeQNe3esomRgaDTgE0CIu7mMIad3qWNOz2LKJljCPktBaRoN/ZxX1zJRYJABJ3AcdeS5ls5wZ4cVz2L8Y2zB1qfWVz9qY7oadp8+R3dyG7idy5XHOblrw4ySitL2V103t8zfFD2uPM9gVerxeK+/XB9fc6p9TUP4lx3N7GjqW7TaOU3mXRTZco8I92KcVXPF13dX3GXUbxDC34MTeoDrWtttuq7xcIaChhdNUzuDWtHbzPYF9Wu1Vt7uUVvt9O6eplOgY0cO09Q7SrM5eZc0mC6Pp5iyou8zdJp9NzPwWDkNwXoXXQohhdlEIObyz2YAwRT4KsogBEtfOA+qn+U7qHYF1n8ap6/FZXhzk5PczbGOFgIiKJ0IiIAiIgCIiAIiIgCIiAIiIAiIgCIiAIiIAiIgCIiAD/2Q==";

const LOGO_URL = new URL("assets/logo-jf.jpg", window.location.href).href;

const defaultOffice = {
  name: "Cartório Juliana",
  subtitle: "Atendimento documental e emissão de recibos e requerimentos",
  city: "Buriti dos Lopes",
  state: "PI",
  footer: "Documento emitido para os devidos fins de direito."
};

const defaultStyles = {
  preset: "abnt",
  font: "'Source Serif 4','Times New Roman',serif",
  size: 12.5,
  lineHeight: 1.95,
  indent: 2,
  spacing: 12
};

const defaultReceipt = {
  name: "",
  doc: "",
  city: "",
  amount: "",
  discount: "",
  method: "PIX",
  service: "",
  date: "",
  protocol: "",
  signer: "",
  role: "",
  notes: ""
};

const defaultRequest = {
  destination: "Ilmo.(a) Sr.(a). Responsável pelo setor competente.",
  name: "",
  doc: "",
  reference: "",
  city: "",
  date: "",
  subject: "",
  body: "",
  signer: "",
  role: "Requerente",
  notes: ""
};

const requestPresets = {
  certidao: {
    subject: "solicitação de certidão",
    body: "O requerente acima qualificado vem, respeitosamente, solicitar a expedição da certidão necessária ao atendimento de seu interesse, pedindo que o documento seja emitido na forma regularmente adotada por este setor.",
    notes: "Documentos pessoais e referência do atendimento podem seguir anexos, se necessário."
  },
  segunda_via: {
    subject: "pedido de segunda via",
    body: "O requerente acima identificado comparece para solicitar a emissão de segunda via do documento anteriormente expedido, em razão de extravio, dano ou impossibilidade de utilização da via original.",
    notes: "Se houver dados da emissão anterior, informe-os para facilitar a localização."
  },
  retificacao: {
    subject: "pedido de retificação cadastral",
    body: "O requerente apresenta o presente pedido a fim de que sejam corrigidos os dados cadastrais constantes do atendimento ou registro interno, conforme documentação comprobatória que acompanha esta solicitação.",
    notes: "Anexar os documentos que comprovem a divergência e a informação correta."
  },
  juntada: {
    subject: "pedido de juntada de documentos",
    body: "O requerente requer a juntada dos documentos anexos ao atendimento ou procedimento já existente, para que passem a integrar o conjunto documental respectivo e produzam os efeitos cabíveis.",
    notes: "Identificar o protocolo ou referência principal antes de imprimir."
  },
  prioridade: {
    subject: "pedido de prioridade de análise",
    body: "O requerente vem solicitar prioridade na análise do presente atendimento, em razão da urgência concreta narrada, esperando a apreciação conforme a possibilidade administrativa do setor competente.",
    notes: "Explique a urgência com objetividade e, se houver, mencione documento comprobatório."
  },
  desistencia: {
    subject: "pedido de desistência",
    body: "O requerente manifesta, por meio deste instrumento, sua desistência do pedido anteriormente apresentado, requerendo o encerramento do andamento correspondente, no que couber.",
    notes: "Se existir protocolo, ele deve ser indicado para facilitar a baixa interna."
  }
};

function cloneData(obj){
  return JSON.parse(JSON.stringify(obj));
}

function loadState(key, fallback){
  try{
    const raw = localStorage.getItem(key);
    if(!raw) return cloneData(fallback);
    return Object.assign(cloneData(fallback), JSON.parse(raw));
  }catch{
    return cloneData(fallback);
  }
}

function saveState(key, value){
  localStorage.setItem(key, JSON.stringify(value));
}

function byId(id){
  return document.getElementById(id);
}

const state = {
  currentTab: "receipt",
  office: loadState(STORAGE_KEYS.office, defaultOffice),
  styles: loadState(STORAGE_KEYS.styles, defaultStyles),
  receipt: loadState(STORAGE_KEYS.receipt, defaultReceipt),
  request: loadState(STORAGE_KEYS.request, defaultRequest),
  templates: loadState(STORAGE_KEYS.templates, []),
  history: loadState(STORAGE_KEYS.history, [])
};

function fillInputs(){
  byId("office-name").value = state.office.name;
  byId("office-subtitle").value = state.office.subtitle;
  byId("office-city").value = state.office.city;
  byId("office-state").value = state.office.state;
  byId("office-footer").value = state.office.footer;

  byId("r-name").value = state.receipt.name;
  byId("r-doc").value = state.receipt.doc;
  byId("r-city").value = state.receipt.city;
  byId("r-amount").value = state.receipt.amount;
  byId("r-discount").value = state.receipt.discount;
  byId("r-method").value = state.receipt.method;
  byId("r-service").value = state.receipt.service;
  byId("r-date").value = state.receipt.date;
  byId("r-protocol").value = state.receipt.protocol;
  byId("r-signer").value = state.receipt.signer;
  byId("r-role").value = state.receipt.role;
  byId("r-notes").value = state.receipt.notes;

  byId("q-destination").value = state.request.destination;
  byId("q-name").value = state.request.name;
  byId("q-doc").value = state.request.doc;
  byId("q-reference").value = state.request.reference;
  byId("q-city").value = state.request.city;
  byId("q-date").value = state.request.date;
  byId("q-subject").value = state.request.subject;
  byId("q-body").value = state.request.body;
  byId("q-signer").value = state.request.signer;
  byId("q-role").value = state.request.role;
  byId("q-notes").value = state.request.notes;

  byId("doc-preset").value = state.styles.preset;
  byId("doc-font").value = state.styles.font;
  byId("doc-size").value = state.styles.size;
  byId("doc-line-height").value = state.styles.lineHeight;
  byId("doc-indent").value = state.styles.indent;
  byId("doc-spacing").value = state.styles.spacing;
}

function moneyToNumber(value){
  const cleaned = String(value || "").replace(/\./g, "").replace(",", ".").replace(/[^\d.-]/g, "");
  const number = Number(cleaned);
  return Number.isFinite(number) ? number : 0;
}

function formatMoney(number){
  return number.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

function extensoCentena(n){
  const units = ["", "um", "dois", "tres", "quatro", "cinco", "seis", "sete", "oito", "nove"];
  const teens = ["dez", "onze", "doze", "treze", "quatorze", "quinze", "dezesseis", "dezessete", "dezoito", "dezenove"];
  const tens = ["", "", "vinte", "trinta", "quarenta", "cinquenta", "sessenta", "setenta", "oitenta", "noventa"];
  const hundreds = ["", "cento", "duzentos", "trezentos", "quatrocentos", "quinhentos", "seiscentos", "setecentos", "oitocentos", "novecentos"];
  if(n === 0) return "";
  if(n === 100) return "cem";
  if(n < 10) return units[n];
  if(n < 20) return teens[n - 10];
  if(n < 100){
    const ten = Math.floor(n / 10);
    const unit = n % 10;
    return tens[ten] + (unit ? " e " + units[unit] : "");
  }
  const hundred = Math.floor(n / 100);
  const remainder = n % 100;
  return hundreds[hundred] + (remainder ? " e " + extensoCentena(remainder) : "");
}

function numberToWords(value){
  const number = moneyToNumber(value);
  const inteiro = Math.floor(number);
  const centavos = Math.round((number - inteiro) * 100);
  const partes = [];
  const milhar = Math.floor(inteiro / 1000);
  const resto = inteiro % 1000;
  if(milhar){
    partes.push(milhar === 1 ? "mil" : extensoCentena(milhar) + " mil");
  }
  if(resto){
    partes.push(extensoCentena(resto));
  }
  const reais = partes.length ? partes.join(resto < 100 && milhar ? " e " : " ") : "zero";
  let texto = reais + (inteiro === 1 ? " real" : " reais");
  if(centavos){
    texto += " e " + extensoCentena(centavos) + (centavos === 1 ? " centavo" : " centavos");
  }
  return texto.charAt(0).toUpperCase() + texto.slice(1);
}

function formatDateLong(dateString, city){
  if(!dateString){
    const today = new Date();
    return `${city || state.office.city || "Buriti dos Lopes"}, ${today.toLocaleDateString("pt-BR", { day: "2-digit", month: "long", year: "numeric" })}`;
  }
  const date = new Date(dateString + "T12:00:00");
  return `${city || state.office.city || "Buriti dos Lopes"}, ${date.toLocaleDateString("pt-BR", { day: "2-digit", month: "long", year: "numeric" })}`;
}

function formatDateWords(dateString){
  const date = dateString ? new Date(dateString + "T12:00:00") : new Date();
  return date.toLocaleDateString("pt-BR", { day: "numeric", month: "long", year: "numeric" });
}

function formatPlaceDateShort(dateString, city){
  const date = dateString ? new Date(dateString + "T12:00:00") : new Date();
  const place = city || state.office.city || "Buriti dos Lopes";
  const uf = state.office.state || "PI";
  return `${place} - ${uf}, ${date.toLocaleDateString("pt-BR")}`;
}

function escapeHtml(text){
  return String(text || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function handleOfficeChange(){
  state.office = {
    name: byId("office-name").value.trim(),
    subtitle: byId("office-subtitle").value.trim(),
    city: byId("office-city").value.trim(),
    state: byId("office-state").value.trim(),
    footer: byId("office-footer").value.trim()
  };
  saveState(STORAGE_KEYS.office, state.office);
  renderPreview();
}

function getReceiptFromForm(){
  return {
    name: byId("r-name").value.trim(),
    doc: byId("r-doc").value.trim(),
    city: byId("r-city").value.trim(),
    amount: byId("r-amount").value.trim(),
    discount: byId("r-discount").value.trim(),
    method: byId("r-method").value,
    service: byId("r-service").value.trim(),
    date: byId("r-date").value,
    protocol: byId("r-protocol").value.trim(),
    signer: byId("r-signer").value.trim(),
    role: byId("r-role").value.trim(),
    notes: byId("r-notes").value.trim()
  };
}

function getRequestFromForm(){
  return {
    destination: byId("q-destination").value.trim(),
    name: byId("q-name").value.trim(),
    doc: byId("q-doc").value.trim(),
    reference: byId("q-reference").value.trim(),
    city: byId("q-city").value.trim(),
    date: byId("q-date").value,
    subject: byId("q-subject").value.trim(),
    body: byId("q-body").value.trim(),
    signer: byId("q-signer").value.trim(),
    role: byId("q-role").value.trim(),
    notes: byId("q-notes").value.trim()
  };
}

function updateDraft(kind){
  if(kind === "receipt"){
    state.receipt = getReceiptFromForm();
    saveState(STORAGE_KEYS.receipt, state.receipt);
  }else{
    state.request = getRequestFromForm();
    saveState(STORAGE_KEYS.request, state.request);
  }
  renderPreview();
}

function switchTab(kind){
  state.currentTab = kind;
  byId("tab-receipt").classList.toggle("active", kind === "receipt");
  byId("tab-request").classList.toggle("active", kind === "request");
  byId("receipt-panel").classList.toggle("hidden", kind !== "receipt");
  byId("request-panel").classList.toggle("hidden", kind !== "request");
  renderTemplates();
  renderHistory();
  renderPreview();
}

function setReceiptService(service){
  byId("r-service").value = service;
  updateDraft("receipt");
}

function applyRequestPreset(type){
  const preset = requestPresets[type];
  if(!preset) return;
  byId("q-subject").value = preset.subject;
  byId("q-body").value = preset.body;
  byId("q-notes").value = preset.notes;
  updateDraft("request");
}

function applyPreset(preset){
  state.styles.preset = preset;
  if(preset === "abnt"){
    Object.assign(state.styles, { font: "'Source Serif 4','Times New Roman',serif", size: 12.5, lineHeight: 1.95, indent: 2, spacing: 12 });
  }else if(preset === "cartorial"){
    Object.assign(state.styles, { font: "Georgia,serif", size: 12.7, lineHeight: 1.9, indent: 1.8, spacing: 10 });
  }else if(preset === "compacto"){
    Object.assign(state.styles, { font: "'Times New Roman',serif", size: 11.8, lineHeight: 1.7, indent: 1.2, spacing: 8 });
  }
  saveState(STORAGE_KEYS.styles, state.styles);
  fillInputs();
  renderPreview();
}

function handleStyleChange(){
  state.styles = {
    preset: "livre",
    font: byId("doc-font").value,
    size: Number(byId("doc-size").value) || 12.5,
    lineHeight: Number(byId("doc-line-height").value) || 1.95,
    indent: Number(byId("doc-indent").value) || 2,
    spacing: Number(byId("doc-spacing").value) || 12
  };
  saveState(STORAGE_KEYS.styles, state.styles);
  byId("doc-preset").value = "livre";
  renderPreview();
}

function buildHeader(metaLeft){
  return `
    <div class="doc-header">
      <div class="doc-brand">
        <h3>${escapeHtml(state.office.name || defaultOffice.name)}</h3>
        <p>${escapeHtml(state.office.subtitle || defaultOffice.subtitle)}<br>${escapeHtml((state.office.city || defaultOffice.city) + (state.office.state ? " - " + state.office.state : ""))}</p>
      </div>
      <div class="doc-meta">${metaLeft}</div>
    </div>
  `;
}

function renderReceiptPreview(){
  const data = state.receipt;
  const bruto = moneyToNumber(data.amount);
  const desconto = moneyToNumber(data.discount);
  const liquido = Math.max(bruto - desconto, 0);
  const amountText = bruto ? formatMoney(bruto) : "[valor]";
  const netText = formatMoney(liquido);
  const extenso = bruto ? numberToWords(bruto) : "[valor por extenso]";
  const nome = data.name || "[nome do pagador]";
  const doc = data.doc ? `, inscrito sob ${escapeHtml(data.doc)}` : "";
  const cidade = data.city ? `, residente ou domiciliado em ${escapeHtml(data.city)}` : "";
  const service = data.service || "[descrição do serviço]";
  const protocol = data.protocol ? ` Vincula-se este recibo à referência ${escapeHtml(data.protocol)}.` : "";
  const notes = data.notes ? `<p>${escapeHtml(data.notes)}</p>` : "";
  const assinatura = data.signer || state.office.name || "[assinatura]";
  const cargo = data.role || "Responsável pela emissão";
  const descontoTrecho = desconto > 0 ? ` Houve desconto no valor de ${formatMoney(desconto)}, resultando no total líquido de ${netText} (${escapeHtml(numberToWords(liquido))}).` : "";
  return `
    ${buildHeader(`Recibo emitido em<br>${escapeHtml(formatDateLong(data.date, data.city))}`)}
    <div class="doc-title">Recibo</div>
    <div class="doc-body" style="font-family:${state.styles.font};font-size:${state.styles.size}pt;line-height:${state.styles.lineHeight};--doc-indent:${state.styles.indent}cm;--doc-paragraph-spacing:${state.styles.spacing}px">
      <p>Recebi de ${escapeHtml(nome)}${doc}${cidade}, para os devidos fins, a quantia de ${escapeHtml(amountText)} (${escapeHtml(extenso)}), paga por meio de ${escapeHtml(data.method || "PIX")}, referente ao serviço de ${escapeHtml(service)}.${protocol}</p>
      <p>${descontoTrecho ? descontoTrecho.trim() : "Declaro, ainda, que o valor acima corresponde ao recebimento ajustado entre as partes, servindo o presente documento como prova bastante para todos os fins de direito."}</p>
      ${notes}
      <p class="no-indent" style="margin-top:28px">${escapeHtml(formatDateLong(data.date, data.city))}.</p>
    </div>
    <div class="signature">
      <div class="signature-line"></div>
      <b>${escapeHtml(assinatura)}</b>
      <span>${escapeHtml(cargo)}</span>
    </div>
    <div style="margin-top:40px;color:#6f5b46;font-size:11px;text-align:center">${escapeHtml(state.office.footer || defaultOffice.footer)}</div>
  `;
}

function renderRequestPreview(){
  const data = state.request;
  const destino = data.destination || "Ilmo.(a) Sr.(a). Responsável pelo setor competente.";
  const nome = data.name || "[nome do requerente]";
  const doc = data.doc ? `, inscrito sob ${escapeHtml(data.doc)}` : "";
  const ref = data.reference ? `<p class="no-indent"><strong>Referência:</strong> ${escapeHtml(data.reference)}</p>` : "";
  const assunto = data.subject ? `<p class="no-indent"><strong>Assunto:</strong> ${escapeHtml(data.subject)}</p>` : "";
  const corpo = data.body || "O requerente acima qualificado vem, respeitosamente, expor e requerer o que entender de direito, aguardando a análise e a providência cabível.";
  const notas = data.notes ? `<p>${escapeHtml(data.notes)}</p>` : "";
  const assinatura = data.signer || data.name || "[assinatura]";
  const qualidade = data.role || "Requerente";
  return `
    ${buildHeader(`Local e data<br>${escapeHtml(formatDateLong(data.date, data.city))}`)}
    <div class="doc-title">Requerimento</div>
    <div class="doc-body" style="font-family:${state.styles.font};font-size:${state.styles.size}pt;line-height:${state.styles.lineHeight};--doc-indent:${state.styles.indent}cm;--doc-paragraph-spacing:${state.styles.spacing}px">
      <p class="no-indent"><strong>${escapeHtml(destino)}</strong></p>
      ${ref}
      ${assunto}
      <p>${escapeHtml(nome)}${doc}, vem, com o devido respeito, à presença de Vossa Senhoria, apresentar o presente requerimento.</p>
      <p>${escapeHtml(corpo)}</p>
      ${notas}
      <p>Termos em que, pede deferimento.</p>
      <p class="no-indent" style="margin-top:28px">${escapeHtml(formatDateLong(data.date, data.city))}.</p>
    </div>
    <div class="signature">
      <div class="signature-line"></div>
      <b>${escapeHtml(assinatura)}</b>
      <span>${escapeHtml(qualidade)}</span>
    </div>
    <div style="margin-top:40px;color:#6f5b46;font-size:11px;text-align:center">${escapeHtml(state.office.footer || defaultOffice.footer)}</div>
  `;
}

function renderTemplates(){
  const container = byId("templates-list");
  const filtered = state.templates.filter(item => item.kind === state.currentTab);
  if(!filtered.length){
    container.innerHTML = `<div class="muted-card">Nenhum modelo salvo para esta área ainda.<br>Monte um documento e clique em <strong>Salvar como modelo</strong>.</div>`;
    return;
  }
  container.innerHTML = filtered.map(item => `
    <div class="collection-item">
      <h4>${escapeHtml(item.name)}</h4>
      <p>${item.kind === "receipt" ? "Modelo de recibo" : "Modelo de requerimento"} salvo localmente para reaproveitar o preenchimento.</p>
      <div class="mini-actions">
        <button class="mini-btn" onclick="applyTemplate('${item.id}')">Aplicar</button>
        <button class="mini-btn danger" onclick="deleteTemplate('${item.id}')">Excluir</button>
      </div>
    </div>
  `).join("");
}

function renderHistory(){
  const container = byId("history-list");
  const filtered = state.history.filter(item => item.kind === state.currentTab);
  if(!filtered.length){
    container.innerHTML = `<div class="muted-card">Ainda não há documentos salvos no histórico desta área.</div>`;
    return;
  }
  container.innerHTML = filtered.map(item => `
    <div class="collection-item">
      <h4>${escapeHtml(item.title)}</h4>
      <p>${escapeHtml(item.when)}</p>
      <div class="mini-actions">
        <button class="mini-btn" onclick="loadHistoryItem('${item.id}')">Abrir</button>
        <button class="mini-btn danger" onclick="deleteHistoryItem('${item.id}')">Excluir</button>
      </div>
    </div>
  `).join("");
}

function saveCurrentTemplate(){
  const name = prompt("Nome para este modelo:");
  if(!name) return;
  const item = {
    id: crypto.randomUUID(),
    kind: state.currentTab,
    name,
    data: cloneData(state.currentTab === "receipt" ? state.receipt : state.request)
  };
  state.templates.unshift(item);
  saveState(STORAGE_KEYS.templates, state.templates);
  renderTemplates();
  toast("Modelo salvo com sucesso.");
}

function applyTemplate(id){
  const item = state.templates.find(entry => entry.id === id);
  if(!item) return;
  if(item.kind === "receipt"){
    state.receipt = Object.assign(cloneData(defaultReceipt), item.data);
    saveState(STORAGE_KEYS.receipt, state.receipt);
  }else{
    state.request = Object.assign(cloneData(defaultRequest), item.data);
    saveState(STORAGE_KEYS.request, state.request);
  }
  fillInputs();
  switchTab(item.kind);
}

function deleteTemplate(id){
  state.templates = state.templates.filter(item => item.id !== id);
  saveState(STORAGE_KEYS.templates, state.templates);
  renderTemplates();
}

function saveCurrentHistory(){
  const title = state.currentTab === "receipt"
    ? `Recibo - ${state.receipt.name || "sem nome"}`
    : `Requerimento - ${state.request.name || "sem nome"}`;
  const item = {
    id: crypto.randomUUID(),
    kind: state.currentTab,
    title,
    when: new Date().toLocaleString("pt-BR"),
    data: cloneData(state.currentTab === "receipt" ? state.receipt : state.request)
  };
  state.history.unshift(item);
  state.history = state.history.slice(0, 30);
  saveState(STORAGE_KEYS.history, state.history);
  renderHistory();
  toast("Documento salvo no histórico.");
}

function loadHistoryItem(id){
  const item = state.history.find(entry => entry.id === id);
  if(!item) return;
  if(item.kind === "receipt"){
    state.receipt = Object.assign(cloneData(defaultReceipt), item.data);
    saveState(STORAGE_KEYS.receipt, state.receipt);
  }else{
    state.request = Object.assign(cloneData(defaultRequest), item.data);
    saveState(STORAGE_KEYS.request, state.request);
  }
  fillInputs();
  switchTab(item.kind);
}

function deleteHistoryItem(id){
  state.history = state.history.filter(item => item.id !== id);
  saveState(STORAGE_KEYS.history, state.history);
  renderHistory();
}

function resetCurrentForm(){
  if(state.currentTab === "receipt"){
    state.receipt = cloneData(defaultReceipt);
    saveState(STORAGE_KEYS.receipt, state.receipt);
  }else{
    state.request = cloneData(defaultRequest);
    saveState(STORAGE_KEYS.request, state.request);
  }
  fillInputs();
  renderPreview();
}

function copyPreviewText(){
  const text = byId("preview-content").innerText;
  navigator.clipboard.writeText(text);
  toast("Texto copiado.");
}

function exportWord(){
  const html = `<!DOCTYPE html><html><head><meta charset="utf-8"></head><body>${byId("preview-content").innerHTML}</body></html>`;
  const blob = new Blob(["\ufeff", html], { type: "application/msword" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `${state.currentTab === "receipt" ? "recibo" : "requerimento"}-${Date.now()}.doc`;
  link.click();
  URL.revokeObjectURL(url);
  toast("Arquivo Word gerado.");
}

function renderReceiptPreviewStyled(){
  const data = state.receipt;
  const bruto = moneyToNumber(data.amount);
  const desconto = moneyToNumber(data.discount);
  const liquido = Math.max(bruto - desconto, 0);
  const amountText = bruto ? formatMoney(bruto) : "[valor]";
  const extenso = bruto ? numberToWords(bruto) : "[valor por extenso]";
  const nome = data.name || "[nome do pagador]";
  const cidade = data.city || "[municipio]";
  const service = data.service || "[descricao do servico]";
  const notes = data.notes ? `<p>${escapeHtml(data.notes)}</p>` : "";
  const assinatura = data.signer || state.office.name || "[assinatura]";
  const cargo = data.role || "Responsavel pela emissao";
  const protocol = data.protocol ? ` referente ao protocolo <strong>${escapeHtml(data.protocol)}</strong>` : "";
  const discountNote = desconto > 0 ? `, ja considerado desconto de <strong>${escapeHtml(formatMoney(desconto))}</strong>, totalizando <strong>${escapeHtml(formatMoney(liquido))}</strong> (${escapeHtml(numberToWords(liquido))})` : "";
  return `
    <div class="receipt-doc">
      <div class="receipt-watermark">
        <img class="receipt-watermark-mark" src="${LOGO_URL}" alt="">
      </div>
      <div class="receipt-top">
        <img class="receipt-logo-mark" src="${LOGO_URL}" alt="Logo do cartorio">
        <div class="receipt-cartorio">${escapeHtml(state.office.name || defaultOffice.name)}</div>
        <div class="receipt-address">${escapeHtml(state.office.subtitle || defaultOffice.subtitle)}<br>${escapeHtml((state.office.city || defaultOffice.city) + " - " + (state.office.state || defaultOffice.state))}</div>
      </div>
      <div class="receipt-title">Recibo de Pagamento</div>
      <div class="receipt-body">
        <p>Recebemos de <strong>${escapeHtml(nome)}</strong>, do municipio de <strong>${escapeHtml(cidade)}</strong>, a quantia de <strong>${escapeHtml(amountText)}</strong> (<strong>${escapeHtml(extenso)}</strong>), paga em <strong>${escapeHtml((data.method || "PIX").toLowerCase())}</strong>, na data de <strong>${escapeHtml(formatDateWords(data.date))}</strong>, referente ao procedimento de pagamento de <strong>${escapeHtml(service)}</strong>${protocol}${discountNote}.</p>
        <p>O presente recibo e emitido para os devidos fins de direito, especialmente para comprovacao de pagamento junto a serventia.</p>
        ${notes}
        <div class="receipt-date-line">${escapeHtml(formatPlaceDateShort(data.date, data.city))}</div>
      </div>
      <div class="receipt-signature">
        <div class="receipt-signature-line"></div>
        <div class="receipt-signature-name">${escapeHtml(assinatura)}</div>
        <div class="receipt-signature-role">${escapeHtml(cargo)}</div>
      </div>
      <div class="receipt-footer-note">${escapeHtml(state.office.footer || defaultOffice.footer)}</div>
    </div>
  `;
}

function renderPreview(){
  byId("preview-content").innerHTML = state.currentTab === "receipt" ? renderReceiptPreviewStyled() : renderRequestPreview();
}

function printPreview(){
  const popup = window.open("", "_blank", "width=900,height=1200");
  if(!popup) return;
  const receiptCss = `
    body{margin:0;background:#fff;color:#25190e;font-family:Arial,sans-serif}
    .sheet{padding:1.6cm 1.9cm}
    .receipt-doc{position:relative}
    .receipt-watermark{position:absolute;inset:125px 0 130px 0;display:flex;align-items:center;justify-content:center;opacity:.055}
    .receipt-watermark-mark{width:340px;max-width:70%;aspect-ratio:1/1;display:block;object-fit:contain;mix-blend-mode:multiply;filter:grayscale(.1) contrast(1.08) brightness(.92)}
    .receipt-top{text-align:center;margin-bottom:18px;position:relative;z-index:1}
    .receipt-logo-mark{width:86px;height:86px;display:block;object-fit:contain;margin:0 auto 4px;mix-blend-mode:multiply;filter:contrast(1.06) saturate(1.02)}
    .receipt-cartorio{font-family:Arial Black,Arial,sans-serif;font-size:22pt;letter-spacing:.03em;text-transform:uppercase;color:#122d74}
    .receipt-address{font-size:10.5pt;line-height:1.45;color:#28211a}
    .receipt-title{margin:24px 0 22px;text-align:center;font-family:Arial Black,Arial,sans-serif;font-size:15pt;letter-spacing:.05em;text-transform:uppercase}
    .receipt-body{position:relative;z-index:1;font-size:12pt;line-height:2;text-align:justify}
    .receipt-body p{margin:0 0 14px}
    .receipt-date-line{margin-top:34px;text-align:right;font-size:12pt}
    .receipt-signature{margin-top:54px;text-align:center;position:relative;z-index:1}
    .receipt-signature-line{width:360px;max-width:100%;margin:0 auto 10px;border-top:1px solid #2f2417}
    .receipt-signature-name{font-size:12pt;font-weight:700}
    .receipt-signature-role{font-size:11pt}
    .receipt-footer-note{margin-top:38px;text-align:center;font-size:10px;color:#6f5b46}
    .doc-header{display:flex;justify-content:space-between;gap:18px;padding-bottom:18px;border-bottom:1px solid #d8c8af;margin-bottom:24px}
    .doc-brand h3{margin:0;font-size:28pt;font-family:'Times New Roman',serif}
    .doc-brand p{margin:8px 0 0;color:#6f5b46;line-height:1.7;font-size:13px}
    .doc-meta{text-align:right;font-size:12px;color:#715d49;line-height:1.7}
    .doc-title{text-align:center;font-weight:700;letter-spacing:.1em;text-transform:uppercase;font-size:15px;margin:4px 0 26px}
    .doc-body{font-family:${state.styles.font};font-size:${state.styles.size}pt;line-height:${state.styles.lineHeight};text-align:justify}
    .doc-body p{margin:0 0 ${state.styles.spacing}px;text-indent:${state.styles.indent}cm}
    .doc-body p.no-indent{text-indent:0}
    .signature{margin-top:48px;text-align:center}
    .signature-line{width:280px;margin:0 auto 8px;border-top:1px solid #3d2b19}
    .signature b{display:block;font-size:12pt}
    .signature span{color:#6f5b46;font-size:11pt}
  `;
  const normalized = byId("preview-content").innerHTML;
  popup.document.write(`<!DOCTYPE html><html><head><meta charset="utf-8"><title>Impressao</title><style>${receiptCss}</style></head><body><div class="sheet">${normalized}</div><script>window.onload=function(){window.print();setTimeout(function(){window.close();},150);};<\/script></body></html>`);
  popup.document.close();
}

function toast(message){
  let el = byId("toast");
  if(!el){
    el = document.createElement("div");
    el.id = "toast";
    el.style.cssText = "position:fixed;right:18px;bottom:18px;padding:12px 16px;background:#132333;color:#eff7fb;border:1px solid rgba(255,255,255,.08);border-radius:14px;box-shadow:0 12px 30px rgba(0,0,0,.25);z-index:9999;font-size:13px;font-weight:700";
    document.body.appendChild(el);
  }
  el.textContent = message;
  el.style.opacity = "1";
  clearTimeout(el._hide);
  el._hide = setTimeout(() => {
    el.style.opacity = "0";
  }, 1800);
}

function init(){
  if(state.office.name === "Atos Essenciais Studio"){
    state.office = cloneData(defaultOffice);
    saveState(STORAGE_KEYS.office, state.office);
  }
  if(!state.receipt.date){
    state.receipt.date = new Date().toISOString().slice(0, 10);
    saveState(STORAGE_KEYS.receipt, state.receipt);
  }
  if(!state.request.date){
    state.request.date = new Date().toISOString().slice(0, 10);
    saveState(STORAGE_KEYS.request, state.request);
  }
  fillInputs();
  switchTab("receipt");
  renderTemplates();
  renderHistory();
  renderPreview();
}

init();
